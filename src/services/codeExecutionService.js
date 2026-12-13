
import {
  Assessment,
  AssessmentAttempt,
  AssessmentQuestion,
  Question,
  QuestionTestCase,
} from '../models/index.js';
import AppError from '../utils/AppError.js';
import { executeSourceCode, executeTestCases } from './dockerExecutionService.js';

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
  customInput,
}) => {
  const attempt = await AssessmentAttempt.findOne({
    where: {
      assessmentId,
      candidateUserId,
    },
  });

  if (!attempt) {
    throw new AppError('Assessment attempt not found', 404);
  }

  if (attempt.status !== 'in_progress') {
    throw new AppError('Assessment is not in progress', 409);
  }

  if (new Date() >= attempt.deadlineAt) {
    throw new AppError('Assessment has expired', 410);
  }

  const assessment = await Assessment.findOne({
    where: {
      id: assessmentId,
      status: 'published',
    },
  });

  if (!assessment) {
    throw new AppError('Assessment not found', 404);
  }

  if (!assessment.allowedLanguages.includes(language)) {
    throw new AppError('Language not allowed', 400);
  }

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

  if (!question.supportedLanguages.includes(language)) {
    throw new AppError('Unsupported language for this question', 400);
  }

  if (customInput !== undefined) {
    const execution = await executeSourceCode({
      language,
      sourceCode,
      input: customInput,
    });

    return {
      status: execution.status,
      output: execution.output,
      error: execution.error,
    };
  }

  const testCases = await QuestionTestCase.findAll({
    where: {
      questionId: question.id,
      type: 'visible',
    },
    order: [['order', 'ASC']],
  });

  if (!testCases.length) {
    throw new AppError('No visible test cases available', 400);
  }

  const results = [];
  const executions = await executeTestCases({
    language,
    sourceCode,
    testCases,
  });

  for (let i = 0; i < testCases.length; i++) {
    const testCase = testCases[i];
    const execution = executions[i];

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
    status: passedCount === results.length
      ? 'passed'
      : 'failed',
    totalTestCases: results.length,
    passedTestCases: passedCount,
    failedTestCases: results.length - passedCount,
    results,
  };
};

export const runPracticeCode = async ({
  questionId,
  language,
  sourceCode,
  customInput,
}) => {
  const question = await Question.findOne({
    where: {
      id: questionId,
      status: 'published',
      visibility: 'public',
      organisationId: null,
    },
  });

  if (!question) {
    throw new AppError('Question not found', 404);
  }

  if (
    question.supportedLanguages?.length &&
    !question.supportedLanguages.includes(language)
  ) {
    throw new AppError('Unsupported language', 400);
  }

  if (customInput !== undefined) {
    const execution = await executeSourceCode({
      language,
      sourceCode,
      input: customInput,
    });

    return {
      status: execution.status,
      output: execution.output,
      error: execution.error,
    };
  }

  const testCases = await QuestionTestCase.findAll({
    where: {
      questionId,
      type: 'visible',
    },
    order: [['order', 'ASC']],
  });

  if (!testCases.length) {
    throw new AppError('No visible test cases available', 400);
  }

  const results = [];
  const executions = await executeTestCases({
    language,
    sourceCode,
    testCases,
  });

  for (let i = 0; i < testCases.length; i++) {
    const testCase = testCases[i];
    const execution = executions[i];

    let status = execution.status;

    if (status === 'completed') {
      status =
        normalizeOutput(execution.output) ===
        normalizeOutput(testCase.expectedOutput)
          ? 'passed'
          : 'wrong_answer';
    }

    results.push({
      testCaseId: testCase.id,
      input: testCase.input,
      expectedOutput: testCase.expectedOutput,
      actualOutput: execution.output,
      error: execution.error,
      status,
    });
  }

  const passedTestCases = results.filter(
    (result) => result.status === 'passed',
  ).length;

  return {
    status: passedTestCases === results.length
      ? 'passed'
      : 'failed',
    totalTestCases: results.length,
    passedTestCases,
    failedTestCases: results.length - passedTestCases,
    results,
  };
};
