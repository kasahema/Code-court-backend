
import { Op } from 'sequelize';

import { sequelize } from '../connection/database.js';

import {
  Assessment,
  AssessmentQuestion,
  AssessmentAttempt,
  AssessmentAnswer,
  QuestionTestCase,
} from '../models/index.js';

import AppError from '../utils/AppError.js';
import { executeSourceCode } from './dockerExecutionService.js';

const SUPPORTED_LANGUAGES = ['python', 'java'];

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

const executeQuestion = async ({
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

export const submitAssessment = async ({
  assessmentId,
  userId,
  answers,
}) => {
  if (!Array.isArray(answers)) {
    throw new AppError('Answers must be an array', 400);
  }

  const attempt = await AssessmentAttempt.findOne({
    where: {
      assessmentId,
      candidateUserId: userId,
    },
  });

  if (!attempt) {
    throw new AppError('Assessment attempt not found', 404);
  }

  if (attempt.status === 'submitted') {
    throw new AppError('Assessment already submitted', 409);
  }

  if (attempt.status === 'expired') {
    throw new AppError('Assessment attempt has expired', 410);
  }

  if (new Date() >= attempt.deadlineAt) {
    await attempt.update({ status: 'expired' });

    throw new AppError('Assessment attempt has expired', 410);
  }

  const assessment = await Assessment.findByPk(assessmentId);

  if (!assessment) {
    throw new AppError('Assessment not found', 404);
  }

  const assessmentQuestions = await AssessmentQuestion.findAll({
    where: { assessmentId },
    order: [['order', 'ASC']],
  });

  if (!assessmentQuestions.length) {
    throw new AppError('Assessment has no questions', 400);
  }

  const questionIds = new Set(
    assessmentQuestions.map((question) => question.id),
  );

  const submittedIds = new Set();

  for (const answer of answers) {
    if (!answer.assessmentQuestionId || !answer.language) {
      throw new AppError(
        'Each answer must include assessmentQuestionId and language',
        400,
      );
    }

    if (!questionIds.has(answer.assessmentQuestionId)) {
      throw new AppError(
        'An answer belongs to a different assessment',
        400,
      );
    }

    if (submittedIds.has(answer.assessmentQuestionId)) {
      throw new AppError(
        'Duplicate answer for an assessment question',
        400,
      );
    }

    submittedIds.add(answer.assessmentQuestionId);

    if (!SUPPORTED_LANGUAGES.includes(answer.language)) {
      throw new AppError(
        `Unsupported language: ${answer.language}`,
        400,
      );
    }

    if (
      !assessment.allowedLanguages.includes(answer.language)
    ) {
      throw new AppError(
        `${answer.language} is not allowed for this assessment`,
        400,
      );
    }

    if (typeof answer.sourceCode !== 'string') {
      throw new AppError('sourceCode must be a string', 400);
    }
  }

  const firstAllowedLanguage = (
    assessment.allowedLanguages || []
  ).find((language) =>
    SUPPORTED_LANGUAGES.includes(language),
  );

  if (!firstAllowedLanguage) {
    throw new AppError(
      'Assessment has no supported programming language',
      400,
    );
  }

  const answerMap = new Map(
    answers.map((answer) => [
      answer.assessmentQuestionId,
      answer,
    ]),
  );

  const preparedAnswers = assessmentQuestions.map(
    (assessmentQuestion) => {
      const submittedAnswer = answerMap.get(
        assessmentQuestion.id,
      );

      return {
        assessmentQuestion,
        language:
          submittedAnswer?.language || firstAllowedLanguage,
        sourceCode: submittedAnswer?.sourceCode || '',
      };
    },
  );

  await sequelize.transaction(async (transaction) => {
    const lockedAttempt = await AssessmentAttempt.findOne({
      where: {
        id: attempt.id,
        status: 'in_progress',
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!lockedAttempt) {
      throw new AppError(
        'Assessment attempt is no longer available',
        409,
      );
    }

    if (new Date() >= lockedAttempt.deadlineAt) {
      throw new AppError('Assessment attempt has expired', 410);
    }

    for (const item of preparedAnswers) {
      const existingAnswer = await AssessmentAnswer.findOne({
        where: {
          attemptId: attempt.id,
          assessmentQuestionId: item.assessmentQuestion.id,
        },
        transaction,
      });

      const values = {
        attemptId: attempt.id,
        assessmentQuestionId: item.assessmentQuestion.id,
        language: item.language,
        sourceCode: item.sourceCode,
        executionStatus: 'pending',
        totalTestCases: 0,
        passedTestCases: 0,
        failedTestCases: 0,
        earnedMarks: 0,
        testCaseResults: [],
        evaluatedAt: null,
      };

      if (existingAnswer) {
        await existingAnswer.update(values, { transaction });
      } else {
        await AssessmentAnswer.create(values, { transaction });
      }
    }
  });

  const questionIdsForExecution = assessmentQuestions.map(
    (item) => item.questionId,
  );

  const testCases = await QuestionTestCase.findAll({
    where: {
      questionId: {
        [Op.in]: questionIdsForExecution,
      },
      type: {
        [Op.in]: ['visible', 'hidden'],
      },
    },
    attributes: [
      'id',
      'questionId',
      'input',
      'expectedOutput',
      'type',
      'order',
    ],
    order: [['order', 'ASC']],
  });

  const testCasesByQuestion = new Map();

  for (const testCase of testCases) {
    if (!testCasesByQuestion.has(testCase.questionId)) {
      testCasesByQuestion.set(testCase.questionId, []);
    }

    testCasesByQuestion.get(testCase.questionId).push(testCase);
  }

  const evaluatedAnswers = [];

  for (const item of preparedAnswers) {
    const questionTestCases =
      testCasesByQuestion.get(
        item.assessmentQuestion.questionId,
      ) || [];

    const evaluation = await executeQuestion({
      assessmentQuestion: item.assessmentQuestion,
      answer: {
        language: item.language,
        sourceCode: item.sourceCode,
      },
      testCases: questionTestCases,
    });

    evaluatedAnswers.push({
      assessmentQuestionId: item.assessmentQuestion.id,
      ...evaluation,
    });
  }

  const totalEarnedMarks = evaluatedAnswers.reduce(
    (total, answer) => total + answer.earnedMarks,
    0,
  );

  const totalPossibleMarks = assessmentQuestions.reduce(
    (total, question) => total + Number(question.marks),
    0,
  );

  const releasedAt = new Date();

  await sequelize.transaction(async (transaction) => {
    const lockedAttempt = await AssessmentAttempt.findOne({
      where: {
        id: attempt.id,
        status: 'in_progress',
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!lockedAttempt) {
      throw new AppError(
        'Assessment attempt has already been submitted',
        409,
      );
    }

    for (const evaluated of evaluatedAnswers) {
      const answer = await AssessmentAnswer.findOne({
        where: {
          attemptId: attempt.id,
          assessmentQuestionId:
            evaluated.assessmentQuestionId,
        },
        transaction,
      });

      if (!answer) {
        throw new AppError(
          'Assessment answer could not be saved',
          500,
        );
      }

      await answer.update(
        {
          executionStatus: evaluated.executionStatus,
          totalTestCases: evaluated.totalTestCases,
          passedTestCases: evaluated.passedTestCases,
          failedTestCases: evaluated.failedTestCases,
          earnedMarks: evaluated.earnedMarks,
          testCaseResults: evaluated.testCaseResults,
          evaluatedAt: releasedAt,
        },
        { transaction },
      );
    }

    await lockedAttempt.update(
      {
        status: 'submitted',
        submittedAt: releasedAt,
        totalEarnedMarks: Number(totalEarnedMarks.toFixed(2)),
        totalPossibleMarks,
        resultsReleasedAt: releasedAt,
      },
      { transaction },
    );
  });

  return {
    assessmentId,
    attemptId: attempt.id,
    status: 'submitted',
    resultsReleasedAt: releasedAt,
    totalEarnedMarks: Number(totalEarnedMarks.toFixed(2)),
    totalPossibleMarks,
    questions: evaluatedAnswers.map((answer) => ({
      assessmentQuestionId: answer.assessmentQuestionId,
      executionStatus: answer.executionStatus,
      totalTestCases: answer.totalTestCases,
      passedTestCases: answer.passedTestCases,
      failedTestCases: answer.failedTestCases,
      earnedMarks: answer.earnedMarks,
      testCaseResults: answer.testCaseResults,
    })),
  };
};
