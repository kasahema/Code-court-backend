
import {
  Assessment,
  AssessmentAttempt,
  AssessmentQuestion,
  Question,
  QuestionTestCase,
} from '../models/index.js';

import AppError from '../utils/AppError.js';
import { executeSourceCode } from './dockerExecutionService.js';

const getActiveAttempt = async ({
  assessmentId,
  candidateUserId,
}) => {
  const attempt = await AssessmentAttempt.findOne({
    where: {
      assessmentId,
      candidateUserId,
    },
    include: [
      {
        model: Assessment,
        as: 'assessment',
      },
    ],
  });

  if (!attempt) {
    throw new AppError('Assessment attempt not found', 404);
  }

  if (attempt.status === 'submitted') {
    throw new AppError('Assessment has already been submitted', 409);
  }

  if (attempt.status === 'expired') {
    throw new AppError('Assessment attempt has expired', 410);
  }

  if (new Date() >= attempt.deadlineAt) {
    await attempt.update({ status: 'expired' });
    throw new AppError('Assessment attempt has expired', 410);
  }

  return attempt;
};

const normalizeOutput = (output) => {
  return output
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trimEnd();
};

export const runAssessmentCode = async ({
  assessmentId,
  assessmentQuestionId,
  candidateUserId,
  language,
  sourceCode,
}) => {
  const attempt = await getActiveAttempt({
    assessmentId,
    candidateUserId,
  });

  const assessmentQuestion = await AssessmentQuestion.findOne({
    where: {
      id: assessmentQuestionId,
      assessmentId,
    },
    include: [
      {
        model: Question,
        as: 'question',
      },
    ],
  });

  if (!assessmentQuestion || !assessmentQuestion.question) {
    throw new AppError('Question not found in this assessment', 404);
  }

  const question = assessmentQuestion.question;

  if (
    !attempt.assessment.allowedLanguages.includes(language)
  ) {
    throw new AppError(
      'This programming language is not supported for this question',
      400,
    );
  }

  const testCases = await QuestionTestCase.findAll({
    where: {
      questionId: question.id,
      type: 'visible',
    },
    attributes: [
      'id',
      'input',
      'expectedOutput',
      'order',
    ],
    order: [['order', 'ASC']],
  });

  const results = [];

  for (const testCase of testCases) {
    const execution = await executeSourceCode({
      language,
      sourceCode,
      input: testCase.input,
    });

    let codeStatus = execution.status;

    if (execution.status === 'completed') {
      codeStatus =
        normalizeOutput(execution.output) ===
        normalizeOutput(testCase.expectedOutput)
          ? 'passed'
          : 'wrong_answer';
    }

    results.push({
      testCaseId: testCase.id,
      order: testCase.order,
      input: testCase.input,
      expectedOutput: testCase.expectedOutput,
      actualOutput: execution.output,
      error: execution.error,
      codeStatus,
    });
  }

  const passedCount = results.filter(
    (result) => result.codeStatus === 'passed',
  ).length;

  return {
    assessmentId,
    assessmentQuestionId,
    language,
    totalTestCases: results.length,
    passedTestCases: passedCount,
    failedTestCases: results.length - passedCount,
    results,
  };
};
