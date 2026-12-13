
import { sequelize } from '../connection/database.js';
import logger from '../utils/logger.js';
import AppError from '../utils/AppError.js';
import {
  Assessment,
  AssessmentAttempt,
  AssessmentQuestion,
  AssessmentQuestionSubmission,
  Question,
  QuestionTestCase,
} from '../models/index.js';
import { executeQuestion } from './assessmentSubmissionService.js';

export const submitAssessmentQuestion = async ({
  assessmentId,
  assessmentQuestionId,
  userId,
  language,
  sourceCode,
}) => {
  let assessmentQuestion;
  let testCases;

  const submission = await sequelize.transaction(
    async (transaction) => {

      const attempt = await AssessmentAttempt.findOne({
        where: {
          assessmentId,
          candidateUserId: userId,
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
        attempt.status === 'expired' ||
        now >= attempt.deadlineAt
      ) {
        throw new AppError('Assessment has expired',410);
      }

      if (attempt.status !== 'in_progress') {
        throw new AppError('Assessment is already submitted',409);
      }

      const assessment = await Assessment.findByPk(
        assessmentId,
        { transaction },
      );

      if (!assessment) {
        throw new AppError('Assessment not found',404);
      }

      if (!assessment.allowedLanguages.includes(language)) {
        throw new AppError('Language not allowed in this assessment',400);
      }

      assessmentQuestion = await AssessmentQuestion.findOne({
        where: {
          id: assessmentQuestionId,
          assessmentId,
        },
        include: [
          {
            model: Question,
            as: 'question',
            required: true,
          },
        ],
        transaction,
      });

      if (!assessmentQuestion) {
        throw new AppError('Assessment question not found',404);
      }

      if (
        !assessmentQuestion.question
          .supportedLanguages.includes(language)
      ) {
        throw new AppError(
          'Language not supported for this question',
          400,
        );
      }

      testCases = await QuestionTestCase.findAll({
        where: {
          questionId: assessmentQuestion.questionId,
        },
        order: [['order', 'ASC']],
        transaction,
      });

      if (!testCases.length) {
        throw new AppError('No test cases available', 400);
      }

      const [timeRows] = await sequelize.query(
        'SELECT clock_timestamp() AS now',
        { transaction },
      );

      const submittedAt = new Date(timeRows[0].now);

      if (submittedAt >= attempt.deadlineAt) {
        throw new AppError('Assessment has expired',410);
      }

      return AssessmentQuestionSubmission.create(
        {
          attemptId: attempt.id,
          assessmentQuestionId,
          language,
          sourceCode,
          submittedAt,
          judgingStatus: 'running',
        },
        { transaction },
      );
    },
  );

  try {
    const evaluation = await executeQuestion({
      assessmentQuestion,
      answer: {
        language,
        sourceCode,
      },
      testCases,
    });

    await submission.update({
      judgingStatus: 'completed',
      verdict: evaluation.executionStatus,
      totalTestCases: evaluation.totalTestCases,
      passedTestCases: evaluation.passedTestCases,
      failedTestCases: evaluation.failedTestCases,
      testCaseResults: evaluation.testCaseResults,
      evaluatedAt: new Date(),
    });

  } catch(error) {
    await submission.update({
      judgingStatus: 'failed',
    });

    logger.error('Assessment question judging failed:', {
      submissionId: submission.id,
      assessmentQuestionId,
      error: error.message,
      stack: error.stack,
    });

    return {
      submissionId: submission.id,
      assessmentQuestionId,
      judgingStatus: 'failed',
      submittedAt: submission.submittedAt,
      message: 'Judging failed. Evaluation requires recovery.',
    };
  }

  return {
    submissionId: submission.id,
    assessmentQuestionId,
    judgingStatus: submission.judgingStatus,
    verdict: submission.verdict,
    totalTestCases: submission.totalTestCases,
    passedTestCases: submission.passedTestCases,
    failedTestCases: submission.failedTestCases,

    testCaseResults: (submission.testCaseResults || []).map(
      (testCase) => {
        if (testCase.type === 'visible') {
          return {
            testCaseId: testCase.testCaseId,
            order: testCase.order,
            type: 'visible',
            input: testCase.input,
            expectedOutput: testCase.expectedOutput,
            actualOutput: testCase.actualOutput,
            error: testCase.error,
            codeStatus: testCase.codeStatus,
          };
        }

        return {
          testCaseId: testCase.testCaseId,
          order: testCase.order,
          type: 'hidden',
          codeStatus: testCase.codeStatus,
        };
      },
    ),

    submittedAt: submission.submittedAt,
  };
};
