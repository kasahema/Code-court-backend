import AppError from '../utils/AppError.js';
import { executeSourceCode } from './dockerExecutionService.js';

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
  let stopped = false;

  for (const testCase of testCases) {
    if (stopped) {
      results.push({
        testCaseId: testCase.id,
        order: testCase.order,
        type: testCase.type,
        codeStatus: 'not_run',
      });

      continue;
    }

    let execution;

    try {
      execution = await executeSourceCode({
        language: answer.language,
        sourceCode: answer.sourceCode,
        input: testCase.input ?? '',
      });
    } catch {
      throw new AppError(
        'Code execution service is unavailable. Please try again.',
        503,
      );
    }

    const codeStatus = getExecutionStatus(
      execution,
      testCase.expectedOutput,
    );

    if (
      codeStatus === 'time_limit_exceeded' ||
      codeStatus === 'output_limit_exceeded'
    ) {
      stopped = true;
    }

    if (testCase.type === 'visible') {
      results.push({
        testCaseId: testCase.id,
        order: testCase.order,
        type: 'visible',
        input: testCase.input,
        expectedOutput: testCase.expectedOutput,
        actualOutput: execution.output ?? '',
        error: execution.error ?? null,
        codeStatus,
      });
    } else {
      results.push({
        testCaseId: testCase.id,
        order: testCase.order,
        type: 'hidden',
        codeStatus,
      });
    }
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
