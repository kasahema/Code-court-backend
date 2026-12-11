
import {
  AssessmentAttempt,
  AssessmentQuestion,
  AssessmentQuestionSubmission,
} from '../models/index.js';
import { Op } from 'sequelize';
import { sequelize } from '../connection/database.js';
import AppError from '../utils/AppError.js';

export const calculateAssessmentScore = async ({
  attempt,
  transaction,
}) => {
  const questions = await AssessmentQuestion.findAll({
    where: {
      assessmentId: attempt.assessmentId,
    },
    order: [['order', 'ASC']],
    transaction,
  });

  const submissions =
    await AssessmentQuestionSubmission.findAll({
      where: {
        attemptId: attempt.id,
        judgingStatus: 'completed',
      },
      order: [
        ['submittedAt', 'ASC'],
        ['id', 'ASC'],
      ],
      transaction,
    });

  const bestSubmissions = new Map();

  for (const submission of submissions) {
    if (!submission.totalTestCases) {
      continue;
    }

    const questionId = submission.assessmentQuestionId;

    const currentBest = bestSubmissions.get(questionId);

    if (
      !currentBest ||
      submission.passedTestCases *
        currentBest.totalTestCases >
      currentBest.passedTestCases *
        submission.totalTestCases
    ) {
      bestSubmissions.set(questionId, submission);
    }
  }

  let totalEarnedMarks = 0;
  let totalPossibleMarks = 0;

  const questionResults = [];

  await AssessmentQuestionSubmission.update(
    {
      isCounting: false,
    },
    {
      where: {
        attemptId: attempt.id,
        isCounting: true,
      },
      transaction,
    },
  );

  for (const question of questions) {
    const marks = Number(question.marks);

    totalPossibleMarks += marks;

    const bestSubmission = bestSubmissions.get(question.id);

    let earnedMarks = 0;

    if (bestSubmission) {
      earnedMarks =
        (marks * bestSubmission.passedTestCases) /
        bestSubmission.totalTestCases;

      await bestSubmission.update(
        {
          isCounting: true,
        },
        { transaction },
      );
    }

    totalEarnedMarks += earnedMarks;

    questionResults.push({
      assessmentQuestionId: question.id,
      questionId: question.questionId,
      submissionId: bestSubmission?.id ?? null,
      verdict: bestSubmission?.verdict ?? 'not_submitted',
      passedTestCases:
        bestSubmission?.passedTestCases ?? 0,
      totalTestCases:
        bestSubmission?.totalTestCases ?? null,
      earnedMarks: Number(earnedMarks.toFixed(2)),
      totalMarks: marks,
    });
  }

  return {
    totalEarnedMarks: Number(
      totalEarnedMarks.toFixed(2),
    ),
    totalPossibleMarks,
    questionResults,
  };
};

export const finalizeAssessment = async ({
  attemptId,
  userId,
  automatic = false,
}) => {
  return sequelize.transaction(async (transaction) => {
    const attempt = await AssessmentAttempt.findOne({
      where: {
        id: attemptId,
        ...(userId ? { candidateUserId: userId } : {}),
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!attempt) {
      throw new AppError('Assessment attempt not found',404);
    }

    const [rows] = await sequelize.query(
      'SELECT clock_timestamp() AS now',
      { transaction },
    );

    const now = new Date(rows[0].now);

    if (
      automatic &&
      attempt.status === 'in_progress' &&
      now < attempt.deadlineAt
    ) {
      return null;
    }

    if (
      attempt.status !== 'in_progress' &&
      attempt.judgingStatus === 'completed'
    ) {
      return {
        attemptId: attempt.id,
        status: attempt.status,
        judgingStatus: attempt.judgingStatus,
        submittedAt: attempt.submittedAt,
        totalEarnedMarks: Number(
          attempt.totalEarnedMarks,
        ),
        totalPossibleMarks: attempt.totalPossibleMarks,
        resultsReleasedAt: attempt.resultsReleasedAt,
      };
    }

    if (attempt.status === 'in_progress') {
      const expired = now >= attempt.deadlineAt;

      await attempt.update(
        {
          status: expired ? 'expired' : 'submitted',
          submittedAt: expired
            ? attempt.deadlineAt
            : now,
        },
        { transaction },
      );
    }

    if (
      attempt.status === 'expired' &&
      !attempt.submittedAt
    ) {
      await attempt.update(
        {
          submittedAt: attempt.deadlineAt,
        },
        { transaction },
      );
    }

    const runningCount =
      await AssessmentQuestionSubmission.count({
        where: {
          attemptId: attempt.id,
          judgingStatus: 'running',
        },
        transaction,
      });

    if (runningCount > 0) {
      return {
        attemptId: attempt.id,
        status: attempt.status,
        judgingStatus: 'pending',
        submittedAt: attempt.submittedAt,
        message: 'Waiting for question evaluations',
      };
    }

    const failedCount =
      await AssessmentQuestionSubmission.count({
        where: {
          attemptId: attempt.id,
          judgingStatus: 'failed',
        },
        transaction,
      });

    if (failedCount > 0) {
      await attempt.update(
        { judgingStatus: 'failed' },
        { transaction },
      );

      return {
        attemptId: attempt.id,
        status: attempt.status,
        judgingStatus: 'failed',
        message: 'Some submissions could not be evaluated',
      };
    }

    const result = await calculateAssessmentScore({
      attempt,
      transaction,
    });

    await attempt.update(
      {
        judgingStatus: 'completed',
        totalEarnedMarks: result.totalEarnedMarks,
        totalPossibleMarks: result.totalPossibleMarks,
        resultsReleasedAt: now,
      },
      { transaction },
    );

    return {
      attemptId: attempt.id,
      status: attempt.status,
      judgingStatus: attempt.judgingStatus,
      submittedAt: attempt.submittedAt,
      resultsReleasedAt: attempt.resultsReleasedAt,
      ...result,
    };
  });
};

export const finalizeExpiredAssessments = async () => {
  const attempts = await AssessmentAttempt.findAll({
    where: {
      [Op.or]: [
        {
          status: 'in_progress',
          deadlineAt: {
            [Op.lte]: sequelize.literal(
              'clock_timestamp()',
            ),
          },
        },
        {
          status: {
            [Op.in]: ['submitted', 'expired'],
          },
          judgingStatus: 'pending',
        },
      ],
    },
    attributes: ['id'],
  });

  for (const attempt of attempts) {
    await finalizeAssessment({
      attemptId: attempt.id,
      automatic: true,
    });
  }
};
