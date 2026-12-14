import { Op } from 'sequelize';
import { sequelize } from '../connection/database.js';
import {
  Assessment,
  AssessmentQuestion,
  AssessmentAttempt,
  AssessmentInvitation,
  Organisation,
  User,
  Question,
  QuestionTestCase,
} from '../models/index.js';
import AppError from '../utils/AppError.js';

const findCandidateInvitation = async ({
  assessmentId,
  userId,
  transaction,
}) => {
  const candidate = await User.findOne({
    where: {
      id: userId,
      role: 'candidate',
      isActive: true,
    },
    transaction,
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
    transaction,
  });

  if (!invitation) {
    throw new AppError('You are not invited to this assessment',403);
  }

  if (!invitation.candidateUserId) {
    await invitation.update(
      { candidateUserId: userId },
      { transaction },
    );
  }

  return candidate;
};

const getAssessmentWithQuestions = async ({
  assessmentId,
  transaction,
  lock,
}) => {
  return Assessment.findOne({
    where: {
      id: assessmentId,
      status: 'published',
    },
    include: [
      {
        model: Organisation,
        as: 'organisation',
        attributes: ['id', 'name'],
      },
      {
        model: AssessmentQuestion,
        as: 'assessmentQuestions',
        attributes: ['id', 'questionId', 'order', 'marks'],
      },
    ],
    order: [[{ model: AssessmentQuestion, as: 'assessmentQuestions' }, 'order', 'ASC']],
    transaction,
    ...(lock ? { lock: transaction.LOCK.UPDATE } : {}),
  });
};

export const getCandidateAssessmentDetails = async ({
  assessmentId,
  userId,
}) => {
  await findCandidateInvitation({ assessmentId, userId });

  const assessment = await getAssessmentWithQuestions({ assessmentId });

  if (!assessment) {
    throw new AppError('Published assessment not found', 404);
  }

  const totalQuestions = assessment.assessmentQuestions.length;

  const totalMarks = assessment.assessmentQuestions.reduce(
    (total, item) => total + item.marks,
    0,
  );

  const attempt = await AssessmentAttempt.findOne({
    where: {
      assessmentId,
      candidateUserId: userId,
    },
    attributes: [
      'id',
      'status',
      'startedAt',
      'deadlineAt',
    ],
  });

  let attemptStatus = attempt?.status || 'not_started';

  if (
    attemptStatus === 'in_progress' &&
  new Date() >= new Date(attempt.deadlineAt)
  ) {
    attemptStatus = 'expired';
  }

  return {
    id: assessment.id,
    title: assessment.title,
    instructions: assessment.instructions,
    organisation: assessment.organisation,
    opensAt: assessment.opensAt,
    closesAt: assessment.closesAt,
    timeZone: assessment.timeZone,
    durationMinutes: assessment.durationMinutes,
    allowedLanguages: assessment.allowedLanguages,
    totalQuestions,
    totalMarks,
    attempt: attempt
      ? {
        id: attempt.id,
        status: attemptStatus,
        startedAt: attempt.startedAt,
        deadlineAt: attempt.deadlineAt,
      }: null,
    restrictClipboard: assessment.restrictClipboard,
    trackTabVisibility: assessment.trackTabVisibility,
    warnOnTabReturn: assessment.warnOnTabReturn,
  };

};

export const startAssessmentAttempt = async ({
  assessmentId,
  userId,
}) => {
  return sequelize.transaction(async (transaction) => {
    await findCandidateInvitation({
      assessmentId,
      userId,
      transaction,
    });

    const assessment = await Assessment.findOne({
      where: {
        id: assessmentId,
        status: 'published',
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!assessment) {
      throw new AppError('Published assessment not found', 404);
    }

    const now = new Date();

    const existingAttempt = await AssessmentAttempt.findOne({
      where: {
        assessmentId,
        candidateUserId: userId,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (existingAttempt) {
      if (
        existingAttempt.status === 'in_progress' &&
        now >= existingAttempt.deadlineAt
      ) {
        await existingAttempt.update(
          { status: 'expired' },
          { transaction },
        );
      }

      return existingAttempt;
    }

    if (now < assessment.opensAt) {
      throw new AppError('This assessment has not opened yet', 400);
    }

    if (now >= assessment.closesAt) {
      throw new AppError('This assessment is closed', 400);
    }

    const durationDeadline = new Date(now.getTime() + assessment.durationMinutes * 60 * 1000);

    const deadlineAt =
      durationDeadline < assessment.closesAt
        ? durationDeadline
        : assessment.closesAt;

    const attempt = await AssessmentAttempt.create(
      {
        assessmentId,
        candidateUserId: userId,
        startedAt: now,
        deadlineAt,
        status: 'in_progress',
      },
      { transaction },
    );

    return attempt;
  });
};

export const getAttemptQuestions = async ({
  assessmentId,
  userId,
}) => {
  const attempt = await AssessmentAttempt.findOne({
    where: {
      assessmentId,
      candidateUserId: userId,
    },
  });

  if (!attempt) {
    throw new AppError(
      'No assessment attempt found for this candidate',
      404,
    );
  }

  if (attempt.status === 'submitted') {
    throw new AppError(
      'This assessment attempt has already been submitted',
      409,
    );
  }

  if (attempt.status === 'expired') {
    throw new AppError('This assessment attempt has expired', 410);
  }

  const now = new Date();

  if (now >= attempt.deadlineAt) {
    await attempt.update({ status: 'expired' });

    throw new AppError('This assessment attempt has expired', 410);
  }

  const assessmentQuestions = await AssessmentQuestion.findAll({
    where: {
      assessmentId,
    },
    attributes: ['id', 'questionId', 'order', 'marks'],
    include: [
      {
        model: Question,
        as: 'question',
        required: true,
        attributes: [
          'id',
          'title',
          'description',
          'difficulty',
          'inputFormat',
          'outputFormat',
          'constraints',
          'topicTags',
          'supportedLanguages',
        ],
        include: [
          {
            model: QuestionTestCase,
            as: 'testCases',
            required: false,
            where: {
              type: 'visible',
            },
            attributes: [
              'id',
              'input',
              'expectedOutput',
              'explanation',
              'order',
            ],
          },
        ],
      },
    ],
    order: [['order', 'ASC']],
  });

  return {
    attemptId: attempt.id,
    assessmentId: attempt.assessmentId,
    startedAt: attempt.startedAt,
    deadlineAt: attempt.deadlineAt,
    remainingTimeSeconds: Math.max(0,
      Math.floor((attempt.deadlineAt.getTime() - now.getTime()) / 1000),
    ),
    questions: assessmentQuestions,
  };
};
