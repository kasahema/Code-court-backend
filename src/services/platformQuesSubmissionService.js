import { Op } from 'sequelize';
import { Question, QuestionTestCase, Submission } from '../models/index.js';
import { executeTestCases } from './dockerExecutionService.js';

const SUPPORTED_LANGUAGES = ['python', 'java'];

const normalizeOutput = (output) => {
  return String(output ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trimEnd();
};

const getSubmissionStatus = (results) => {
  if (results.every((result) => result.status === 'passed')) {
    return 'accepted';
  }

  const executionErrors = [
    'time_limit_exceeded',
    'output_limit_exceeded',
    'runtime_error',
    'error',
  ];

  for (const errorStatus of executionErrors) {
    if (results.some((result) => result.status === errorStatus)) {
      return errorStatus;
    }
  }

  return 'wrong_answer';
};

export const submitPlatformQuesCode = async ({
  userId,
  questionId,
  language,
  sourceCode,
}) => {
  if (!userId || !questionId) {
    throw new Error('User and question are required');
  }

  if (!SUPPORTED_LANGUAGES.includes(language)) {
    throw new Error('Unsupported programming language');
  }

  if (!sourceCode || !sourceCode.trim()) {
    throw new Error('Source code cannot be empty');
  }

  const question = await Question.findOne({
    where: {
      id: questionId,
      status: 'published',
      visibility: 'public',
      organisationId: null,
    },
    attributes: ['id', 'title'],
  });

  if (!question) {
    throw new Error('question not found');
  }

  const testCases = await QuestionTestCase.findAll({
    where: {
      questionId,
      type: {
        [Op.in]: ['visible', 'hidden'],
      },
    },
    attributes: ['id', 'input', 'expectedOutput', 'order', 'type'],
    order: [['order', 'ASC']],
  });

  if (!testCases.length) {
    throw new Error('No test cases available for this question');
  }

  const executionResults = [];
  const executions = await executeTestCases({
    language,
    sourceCode,
    testCases,
  });

  for (let i = 0; i < testCases.length; i++) {
    const testCase = testCases[i];
    const execution = executions[i];

    let resultStatus;

    if (execution.status !== 'completed') {
      resultStatus = execution.status;
    } else {
      const actualOutput = normalizeOutput(execution.output);
      const expectedOutput = normalizeOutput(testCase.expectedOutput);

      resultStatus =
        actualOutput === expectedOutput ? 'passed' : 'wrong_answer';
    }

    if (testCase.type === 'visible') {
      executionResults.push({
        testCaseId: testCase.id,
        order: testCase.order,
        type: 'visible',
        status: resultStatus,
        input: testCase.input,
        expectedOutput: testCase.expectedOutput,
        actualOutput: execution.output ?? '',
        error: execution.error ?? null,
      });
    } else {
      executionResults.push({
        testCaseId: testCase.id,
        order: testCase.order,
        type: 'hidden',
        status: resultStatus,
      });
    }
  }

  const passedTestCases = executionResults.filter(
    (result) => result.status === 'passed',
  ).length;

  const failedTestCases = executionResults.length - passedTestCases;

  const status = getSubmissionStatus(executionResults);

  const submission = await Submission.create({
    userId,
    questionId,
    language,
    sourceCode,
    status,
    totalTestCases: executionResults.length,
    passedTestCases,
    failedTestCases,
    testCaseResults: executionResults,
  });

  return {
    submissionId: submission.id,
    questionId,
    language,
    status,
    totalTestCases: executionResults.length,
    passedTestCases,
    failedTestCases,
    testCaseResults: executionResults,
    submittedAt: submission.createdAt,
  };
};

export const getPlatformQuesSubmissionHistory = async ({
  userId,
  questionId,
}) => {
  if (!userId || !questionId) {
    throw new Error(`Missing IDs: userId=${userId}, questionId=${questionId}`);
  }
  const question = await Question.findOne({
    where: {
      id: questionId,
      status: 'published',
      visibility: 'public',
      organisationId: null,
    },
    attributes: ['id'],
  });

  if (!question) {
    throw new Error('Public question not found');
  }

  const submissions = await Submission.findAll({
    where: {
      userId,
      questionId,
    },
    attributes: [
      'id',
      'language',
      'status',
      'totalTestCases',
      'passedTestCases',
      'failedTestCases',
      'createdAt',
    ],
    order: [['createdAt', 'DESC']],
  });

  return submissions;
};

export const getPlatfornQuesSubmissionDetails = async ({
  userId,
  submissionId,
}) => {
  if (!userId || !submissionId) {
    throw new Error(
      `Missing IDs: userId=${userId}, submissionId=${submissionId}`,
    );
  }
  const submission = await Submission.findOne({
    where: {
      id: submissionId,
      userId,
    },
    attributes: [
      'id',
      'questionId',
      'language',
      'sourceCode',
      'status',
      'totalTestCases',
      'passedTestCases',
      'failedTestCases',
      'testCaseResults',
      'createdAt',
    ],
    include: [
      {
        model: Question,
        as: 'question',
        attributes: ['id', 'title'],
        required: true,
        where: {
          status: 'published',
          visibility: 'public',
          organisationId: null,
        },
      },
    ],
  });

  if (!submission) {
    throw new Error('Submission not found');
  }

  return submission;
};
