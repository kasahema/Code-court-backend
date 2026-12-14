import { Op } from 'sequelize';
import AppError from '../../utils/AppError.js';
import {
  Assessment,
  AssessmentInvitation,
  AssessmentAttempt,
  User,
  AssessmentIntegrityEvent,
  AssessmentQuestion,
  Question,
  AssessmentQuestionSubmission,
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

export const getAssessmentIntegrityEvents = async ({
  organisationId,
  assessmentId,
  attemptId,
}) => {
  const assessment = await Assessment.findOne({
    where: {
      id: assessmentId,
      organisationId,
    },
    attributes: ['id', 'title'],
  });

  if (!assessment) {
    throw new AppError('Assessment not found', 404);
  }

  const attempt = await AssessmentAttempt.findOne({
    where: {
      id: attemptId,
      assessmentId,
    },
    attributes: ['id', 'status', 'candidateUserId'],
  });

  if (!attempt) {
    throw new AppError('Assessment attempt not found', 404);
  }

  if (attempt.status === 'in_progress') {
    throw new AppError(
      'Assessment attempt is still in progress',
      409,
    );
  }

  const events = await AssessmentIntegrityEvent.findAll({
    where: {
      attemptId,
    },

    attributes: [
      'id',
      'eventType',
      'assessmentQuestionId',
      'createdAt',
    ],

    include: [
      {
        model: AssessmentQuestion,
        as: 'assessmentQuestion',
        attributes: ['id', 'order'],
        required: false,

        include: [
          {
            model: Question,
            as: 'question',
            attributes: ['id', 'title'],
            required: false,
          },
        ],
      },
    ],

    order: [
      ['createdAt', 'ASC'],
      ['id', 'ASC'],
    ],
  });

  return events;
};

export const getCandidateReview = async ({
  organisationId,
  assessmentId,
  attemptId,
}) => {
  const assessment = await Assessment.findOne({
    where: {
      id: assessmentId,
      organisationId,
    },
    attributes: [
      'id',
      'title',
      'status',
      'timeZone',
      'durationMinutes',
      'opensAt',
      'closesAt',
    ],
  });

  if (!assessment) {
    throw new AppError('Assessment not found', 404);
  }

  const attempt = await AssessmentAttempt.findOne({
    where: {
      id: attemptId,
      assessmentId,
    },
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
      'resultsReleasedAt',
      'reviewerNotes',
    ],
  });

  if (!attempt) {
    throw new AppError('Assessment attempt not found', 404);
  }

  if (!['submitted', 'expired'].includes(attempt.status)) {
    throw new AppError(
      'Assessment attempt is not finalized',
      409,
    );
  }

  const [candidate, assessmentQuestions, submissions] =
    await Promise.all([
      User.findByPk(attempt.candidateUserId, {
        attributes: ['id', 'name', 'email'],
        paranoid: false,
      }),

      AssessmentQuestion.findAll({
        where: {
          assessmentId,
        },
        attributes: [
          'id',
          'questionId',
          'order',
          'marks',
        ],
        include: [
          {
            model: Question,
            as: 'question',
            attributes: [
              'id',
              'title',
              'difficulty',
            ],
            required: false,
          },
        ],
        order: [['order', 'ASC']],
      }),

      AssessmentQuestionSubmission.findAll({
        where: {
          attemptId,
        },
        attributes: [
          'id',
          'assessmentQuestionId',
          'language',
          'judgingStatus',
          'verdict',
          'totalTestCases',
          'passedTestCases',
          'failedTestCases',
          'isCounting',
          'submittedAt',
        ],
        order: [['submittedAt', 'DESC']],
      }),
    ]);

  const submissionsByQuestion = new Map();

  for (const submission of submissions) {
    const questionId = submission.assessmentQuestionId;

    if (!submissionsByQuestion.has(questionId)) {
      submissionsByQuestion.set(questionId, []);
    }

    submissionsByQuestion.get(questionId).push(
      submission,
    );
  }

  const questions = assessmentQuestions.map(
    (assessmentQuestion) => {
      const questionSubmissions =
        submissionsByQuestion.get(
          assessmentQuestion.id,
        ) || [];

      const countingSubmission =
        questionSubmissions.find(
          (submission) =>
            submission.isCounting &&
            submission.judgingStatus === 'completed',
        ) || null;

      let earnedMarks = null;

      if (attempt.judgingStatus === 'completed') {
        if (questionSubmissions.length === 0) {
          earnedMarks = 0;
        } else if (
          countingSubmission &&
          countingSubmission.totalTestCases > 0
        ) {
          earnedMarks =
            (countingSubmission.passedTestCases /
              countingSubmission.totalTestCases) *
            Number(assessmentQuestion.marks);
        }
      }

      return {
        id: assessmentQuestion.id,
        questionId: assessmentQuestion.questionId,
        order: assessmentQuestion.order,
        marks: assessmentQuestion.marks,
        question: assessmentQuestion.question,
        submissions: questionSubmissions,
        countingSubmission,
        earnedMarks,
      };
    },
  );

  const statistics = {
    totalQuestions: questions.length,

    attemptedQuestions: questions.filter(
      (question) => question.submissions.length > 0,
    ).length,

    totalSubmissions: submissions.length,
  };

  return {
    assessment,
    candidate,
    attempt,
    questions,
    statistics,
  };
};

export const updateReviewerNotes = async ({
  organisationId,
  assessmentId,
  attemptId,
  reviewerNotes,
}) => {
  const assessment = await Assessment.findOne({
    where: {
      id: assessmentId,
      organisationId,
      status: {
        [Op.in]: ['published', 'archived'],
      },
    },
    attributes: ['id'],
  });

  if (!assessment) {
    throw new AppError('Assessment not found', 404);
  }

  const attempt = await AssessmentAttempt.findOne({
    where: {
      id: attemptId,
      assessmentId,
    },
    attributes: [
      'id',
      'status',
      'reviewerNotes',
    ],
  });

  if (!attempt) {
    throw new AppError('Assessment attempt not found',404);
  }

  if (!['submitted', 'expired'].includes(attempt.status)) {
    throw new AppError('Assessment attempt is not finalized',409);
  }

  await attempt.update({
    reviewerNotes: reviewerNotes?.trim() || null,
  });

  return {
    attemptId: attempt.id,
    reviewerNotes: attempt.reviewerNotes,
  };
};
