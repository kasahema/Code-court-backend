import {
  AssessmentAttempt,
  Assessment,
  AssessmentAnswer,
  AssessmentQuestion,
  Question,
} from '../models/index.js';

import AppError from '../utils/AppError.js';

export const getCandidateAssessmentResults = async ({
  attemptId,
  userId,
}) => {
  const attempt = await AssessmentAttempt.findOne({
    where: {
      id: attemptId,
      candidateUserId: userId,
    },
    attributes: [
      'id',
      'assessmentId',
      'candidateUserId',
      'startedAt',
      'deadlineAt',
      'submittedAt',
      'status',
      'totalEarnedMarks',
      'totalPossibleMarks',
      'resultsReleasedAt',
    ],
    include: [
      {
        model: Assessment,
        as: 'assessment',
        attributes: ['id', 'title'],
      },
      {
        model: AssessmentAnswer,
        as: 'answers',
        attributes: [
          'id',
          'assessmentQuestionId',
          'language',
          'executionStatus',
          'totalTestCases',
          'passedTestCases',
          'failedTestCases',
          'earnedMarks',
          'testCaseResults',
          'evaluatedAt',
        ],
        include: [
          {
            model: AssessmentQuestion,
            as: 'assessmentQuestion',
            attributes: ['id', 'order', 'marks'],
            include: [
              {
                model: Question,
                as: 'question',
                attributes: ['id', 'title', 'difficulty'],
              },
            ],
          },
        ],
      },
    ],
  });

  if (!attempt) {
    throw new AppError('Assessment attempt not found', 404);
  }

  if (
    attempt.status !== 'submitted' ||
    !attempt.resultsReleasedAt
  ) {
    throw new AppError(
      'Assessment results are not available yet',
      409,
    );
  }

  const questions = attempt.answers
    .map((answer) => {
      // Remove all sensitive fields from hidden test cases.
      const testCaseResults = (answer.testCaseResults || []).map(
        (testCase) => {
          if (testCase.type === 'hidden') {
            return {
              testCaseId: testCase.testCaseId,
              order: testCase.order,
              type: 'hidden',
              codeStatus: testCase.codeStatus,
            };
          }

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
        },
      );

      return {
        assessmentQuestionId: answer.assessmentQuestionId,
        order: answer.assessmentQuestion?.order,
        title: answer.assessmentQuestion?.question?.title,
        difficulty: answer.assessmentQuestion?.question?.difficulty,
        marks: answer.assessmentQuestion?.marks,
        language: answer.language,
        executionStatus: answer.executionStatus,
        totalTestCases: answer.totalTestCases,
        passedTestCases: answer.passedTestCases,
        failedTestCases: answer.failedTestCases,
        earnedMarks: answer.earnedMarks,
        evaluatedAt: answer.evaluatedAt,
        testCaseResults,
      };
    })
    .sort((a, b) => a.order - b.order);

  return {
    assessmentId: attempt.assessmentId,
    assessmentTitle: attempt.assessment?.title,
    attemptId: attempt.id,
    status: attempt.status,
    startedAt: attempt.startedAt,
    deadlineAt: attempt.deadlineAt,
    submittedAt: attempt.submittedAt,
    resultsReleasedAt: attempt.resultsReleasedAt,
    totalEarnedMarks: attempt.totalEarnedMarks,
    totalPossibleMarks: attempt.totalPossibleMarks,
    questions,
  };
};
