import AppError from '../utils/AppError.js';
import logger from '../utils/logger.js';
import { executeTestCases } from './dockerExecutionService.js';

const normalizeOutput = (output = '') => {
  return String(output)
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim();
};

const getExecutionStatus = (execution, expectedOutput) => {
  if (execution.status === 'completed') {
    return normalizeOutput(execution.output) ===
      normalizeOutput(expectedOutput)
      ? 'passed'
      : 'wrong_answer';
  }
  if (
    [
      'runtime_error',
      'time_limit_exceeded',
      'output_limit_exceeded',
      'not_run',
    ].includes(execution.status)
  ) {
    return execution.status;
  }

  throw new AppError(
    'Code execution service failed. Please try submitting again.',
    503,
  );
};

const calculateQuestionMarks = ({
  marks,
  passedTestCases,
  totalTestCases,
}) => {
  if (!totalTestCases) return 0;

  return Number(
    (
      (Number(marks) * passedTestCases) /
      totalTestCases
    ).toFixed(2),
  );
};

export const executeQuestion = async ({
  assessmentQuestion,
  answer,
  testCases,
}) => {
  const results = [];

  let executions;

  try {
    executions = await executeTestCases({
      language: answer.language,
      sourceCode: answer.sourceCode,
      testCases,
    });
  } catch(error) {
    logger.error('Assessment execution failed:', error);
    throw new AppError(
      'Code execution service is unavailable. Please try again.',
      503,
    );
  }

  for (let i = 0; i < testCases.length; i++) {
    const testCase = testCases[i];
    const execution = executions[i];

    const codeStatus = getExecutionStatus(
      execution,
      testCase.expectedOutput,
    );

    results.push({
      testCaseId: testCase.id,
      order: testCase.order,
      type: testCase.type,
      input: testCase.input,
      expectedOutput: testCase.expectedOutput,
      actualOutput: execution.output ?? '',
      error: execution.error ?? null,
      codeStatus,
    });

  }

  const passedTestCases = results.filter(
    (result) => result.codeStatus === 'passed',
  ).length;

  const totalTestCases = testCases.length;

  const failedTestCases = totalTestCases - passedTestCases;

  const executionStatuses = results.map(
    (result) => result.codeStatus,
  );

  let executionStatus = 'wrong_answer';

  if (
    totalTestCases > 0 &&
    passedTestCases === totalTestCases
  ) {
    executionStatus = 'accepted';
  } else if (
    executionStatuses.includes('time_limit_exceeded')
  ) {
    executionStatus = 'time_limit_exceeded';
  } else if (
    executionStatuses.includes('output_limit_exceeded')
  ) {
    executionStatus = 'output_limit_exceeded';
  } else if (
    executionStatuses.includes('runtime_error')
  ) {
    executionStatus = 'runtime_error';
  }

  const earnedMarks = calculateQuestionMarks({
    marks: assessmentQuestion.marks,
    passedTestCases,
    totalTestCases,
  });

  return {
    executionStatus,
    totalTestCases,
    passedTestCases,
    failedTestCases,
    earnedMarks,
    testCaseResults: results,
  };
};
