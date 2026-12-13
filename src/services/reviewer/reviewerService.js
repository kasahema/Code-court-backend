import { Op } from 'sequelize';
import AppError from '../../utils/AppError.js';
import {
  Assessment,
  AssessmentInvitation,
  AssessmentAttempt,
  User,
} from '../../models/index.js';

export const getReviewAssessments = async ({
  organisationId,
}) => {
  const assessments = await Assessment.findAll({
    where: {
      organisationId,
      status: {
        [Op.in]: ['published', 'archived'],
      },
    },
    attributes: [
      'id',
      'title',
      'status',
      'opensAt',
      'closesAt',
      'durationMinutes',
      'timeZone',
      'createdAt',
    ],
    order: [['createdAt', 'DESC']],
    raw: true,
  });

  if (!assessments.length) {
    return [];
  }

  const assessmentIds = assessments.map(
    (assessment) => assessment.id,
  );

  const [invitationCounts, attempts] = await Promise.all([
    AssessmentInvitation.count({
      where: {
        assessmentId: {
          [Op.in]: assessmentIds,
        },
      },
      group: ['assessmentId'],
    }),

    AssessmentAttempt.findAll({
      where: {
        assessmentId: {
          [Op.in]: assessmentIds,
        },
      },
      attributes: [
        'assessmentId',
        'status',
        'judgingStatus',
      ],
      raw: true,
    }),
  ]);

  const invitationCountMap = new Map(
    invitationCounts.map((item) => [
      item.assessmentId,
      Number(item.count),
    ]),
  );

  const attemptStatsMap = new Map();

  for (const attempt of attempts) {
    if (!attemptStatsMap.has(attempt.assessmentId)) {
      attemptStatsMap.set(attempt.assessmentId, {
        totalAttempts: 0,
        inProgress: 0,
        completed: 0,
        judgingPending: 0,
        judgingFailed: 0,
      });
    }

    const stats = attemptStatsMap.get(
      attempt.assessmentId,
    );

    stats.totalAttempts++;

    if (attempt.status === 'in_progress') {
      stats.inProgress++;
    }

    if (
      attempt.status === 'submitted' ||
      attempt.status === 'expired'
    ) {
      stats.completed++;

      if (attempt.judgingStatus === 'pending') {
        stats.judgingPending++;
      }

      if (attempt.judgingStatus === 'failed') {
        stats.judgingFailed++;
      }
    }
  }

  return assessments.map((assessment) => {
    const totalInvited =
      invitationCountMap.get(assessment.id) || 0;

    const stats = attemptStatsMap.get(assessment.id) || {
      totalAttempts: 0,
      inProgress: 0,
      completed: 0,
      judgingPending: 0,
      judgingFailed: 0,
    };

    return {
      ...assessment,
      statistics: {
        totalInvited,
        ...stats,
        notStarted: Math.max(
          0,
          totalInvited - stats.totalAttempts,
        ),
      },
    };
  });
};

export const getAssessmentCandidates = async ({
  organisationId,
  assessmentId,
}) => {
  const assessment = await Assessment.findOne({
    where: {
      id: assessmentId,
      organisationId,
      status: {
        [Op.in]: ['published', 'archived'],
      },
    },
    attributes: [
      'id',
      'title',
      'status',
      'opensAt',
      'closesAt',
      'durationMinutes',
      'timeZone',
    ],
  });

  if (!assessment) {
    throw new AppError('Assessment not found', 404);
  }

  const [invitations, attempts] = await Promise.all([
    AssessmentInvitation.findAll({
      where: { assessmentId },
      attributes: [
        'id',
        'candidateEmail',
        'candidateUserId',
        'createdAt',
      ],
      include: [
        {
          model: User,
          as: 'candidate',
          attributes: ['id', 'name', 'email'],
        },
      ],
      order: [['createdAt', 'DESC']],
    }),

    AssessmentAttempt.findAll({
      where: { assessmentId },
      attributes: [
        'id',
        'candidateUserId',
        'status',
        'judgingStatus',
        'startedAt',
        'deadlineAt',
        'submittedAt',
        'totalEarnedMarks',
        'totalPossibleMarks',
      ],
    }),
  ]);

  const attemptMap = new Map(
    attempts.map((attempt) => [
      attempt.candidateUserId,
      attempt,
    ]),
  );

  const isClosed = Date.now() >= new Date(assessment.closesAt).getTime();

  const candidates = invitations.map((invitation) => {
    const attempt = attemptMap.get(invitation.candidateUserId);

    const participationStatus = attempt
      ? attempt.status
      : isClosed
        ? 'absent'
        : 'invited';

    return {
      invitationId: invitation.id,
      candidateUserId: invitation.candidateUserId,
      candidateName: invitation.candidate?.name || null,
      candidateEmail: invitation.candidateEmail,
      invitedAt: invitation.createdAt,
      participationStatus,
      attempt: attempt || null,
    };
  });

  return {
    assessment,
    candidates,
  };
};
