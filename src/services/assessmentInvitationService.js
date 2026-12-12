import { Op } from 'sequelize';
import {
  Assessment,
  AssessmentInvitation,
  AssessmentAttempt,
  Organisation,
  OrganisationMember,
  User,
} from '../models/index.js';
import AppError from '../utils/AppError.js';

import { sendAssessmentInvitationEmail } from './emailService.js';

const ensureOrganisationAdmin = async (organisationId, userId) => {
  const organisation = await Organisation.findOne({
    where: { id: organisationId, isActive: true },
  });

  if (!organisation) {
    throw new AppError('Organisation not found', 404);
  }

  const membership = await OrganisationMember.findOne({
    where: {
      organisationId,
      userId,
      roles: {
        [Op.contains]:['org_admin'],
      },
      status: 'active',
    },
  });

  if (!membership) {
    throw new AppError( 'Only organisation administrators can invite candidates',403 );
  }
};

export const createAssessmentInvitation = async ({
  organisationId,
  assessmentId,
  userId,
  candidateEmail,
}) => {
  await ensureOrganisationAdmin(organisationId, userId);

  const assessment = await Assessment.findOne({
    where: {
      id: assessmentId,
      organisationId,
      status: 'published',
    },
  });

  if (!assessment) {
    throw new AppError('Published assessment not found', 404);
  }

  const normalizedEmail = candidateEmail.trim().toLowerCase();

  const existingUser = await User.findOne({
    where: { email: normalizedEmail },
  });

  if (existingUser && existingUser.role !== 'candidate') {
    throw new AppError(
      'This email address does not belong to a candidate account',
      400,
    );
  }

  const existingInvitation = await AssessmentInvitation.findOne({
    where: {
      assessmentId,
      candidateEmail: normalizedEmail,
    },
  });

  if (existingInvitation) {
    throw new AppError('This candidate has already been invited to the assessment',409);
  }
  if (new Date(assessment.closesAt) <= new Date()) {
    throw new AppError(
      'Cannot invite candidates to a closed assessment',
      400,
    );
  }

  await sendAssessmentInvitationEmail({
    assessmentId,
    email:candidateEmail,
    assessment,
    organisationId,
  });

  const invitation = await AssessmentInvitation.create({
    assessmentId,
    candidateEmail: normalizedEmail,
    candidateUserId: existingUser?.id ?? null,
    invitedByUserId: userId,
  });


  return invitation;
};

export const getAssessmentInvitations = async ({
  organisationId,
  assessmentId,
  userId,
}) => {
  await ensureOrganisationAdmin(organisationId, userId);

  const assessment = await Assessment.findOne({
    where: { id: assessmentId, organisationId },
  });

  if (!assessment) {
    throw new AppError('Assessment not found', 404);
  }

  return AssessmentInvitation.findAll({
    where: { assessmentId },
    include: [
      {
        model: User,
        as: 'candidate',
        attributes: ['id', 'name', 'email'],
        required: false,
      },
    ],
    order: [['createdAt', 'DESC']],
  });
};


export const getCandidateAssessmentInvitations = async (userId) => {
  const candidate = await User.findOne({
    where: {
      id: userId,
      role: 'candidate',
      isActive: true,
    },
  });

  if (!candidate) {
    throw new AppError('Candidate account not found', 404);
  }

  const invitations = await AssessmentInvitation.findAll({
    where: {
      [Op.or]: [
        { candidateUserId: userId },
        { candidateEmail: candidate.email.toLowerCase() },
      ],
    },
    include: [
      {
        model: Assessment,
        as: 'assessment',
        where: { status: 'published' },
        attributes: [
          'id',
          'title',
          'instructions',
          'opensAt',
          'closesAt',
          'durationMinutes',
          'timeZone',
          'allowedLanguages',
        ],
      },
    ],
    order: [['createdAt', 'DESC']],
  });

  const assessmentIds = invitations.map(
    (invitation) => invitation.assessmentId,
  );

  const attempts = await AssessmentAttempt.findAll({
    where: {
      candidateUserId: userId,
      assessmentId: {
        [Op.in]: assessmentIds,
      },
    },
    attributes: [
      'id',
      'assessmentId',
      'status',
      'judgingStatus',
      'startedAt',
      'deadlineAt',
      'submittedAt',
    ],
  });

  const attemptMap = new Map();

  for (const attempt of attempts) {
    attemptMap.set(
      attempt.assessmentId,
      attempt.toJSON(),
    );
  }

  return invitations.map((invitation) => {
    const data = invitation.toJSON();

    data.assessment.attempt = attemptMap.get(data.assessmentId) || null;

    return data;
  });
};

export const ensureCandidateHasAssessmentInvitation = async ({assessmentId,userId}) => {
  const candidate = await User.findOne({
    where: { id: userId, role: 'candidate', isActive: true },
  });

  if (!candidate) {
    throw new AppError('Candidate account not found', 404);
  }

  const invitation = await AssessmentInvitation.findOne({
    where: {
      assessmentId,
      [Op.or]: [
        { candidateUserId: userId },
        { candidateEmail: candidate.email.toLowerCase() },
      ],
    },
  });

  if (!invitation) {
    throw new AppError('You are not invited to this assessment',403 );
  }

  if (!invitation.candidateUserId) {
    await invitation.update({ candidateUserId: userId });
  }

  return invitation;
};
