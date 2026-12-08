
import { Question, QuestionTestCase } from '../models/index.js';
import AppError from '../utils/AppError.js';

const findPlatformQuestion = async (questionId) => {
  const question = await Question.findOne({
    where: {
      id: questionId,
      organisationId: null,
    },
  });

  if (!question) {
    throw new AppError('Platform question not found', 404);
  }

  if (question.status !== 'draft') {
    throw new AppError(
      'Test cases can only be modified while the question is in draft',
      400,
    );
  }

  return question;
};

export const createPlatformTestCase = async ({
  questionId,
  input,
  expectedOutput,
  type,
  explanation,
  order,
}) => {
  const question = await findPlatformQuestion(questionId);

  const existingCases = await QuestionTestCase.count({
    where: { questionId: question.id },
  });

  const nextOrder = order ?? existingCases + 1;

  if (type === 'hidden' && explanation?.trim()) {
    throw new AppError(
      'Hidden test cases cannot have explanations',
      400,
    );
  }

  return await QuestionTestCase.create({
    questionId,
    input,
    expectedOutput,
    type,
    explanation: type === 'hidden' ? null : explanation ?? null,
    order: nextOrder,
  });
};

export const getPlatformTestCases = async ({ questionId }) => {
  const question = await Question.findOne({
    where: {
      id: questionId,
      organisationId: null,
    },
  });

  if (!question) {
    throw new AppError('Platform question not found', 404);
  }

  return await QuestionTestCase.findAll({
    where: { questionId },
    order: [['order', 'ASC']],
  });
};

export const updatePlatformTestCase = async ({
  questionId,
  testCaseId,
  input,
  expectedOutput,
  type,
  explanation,
  order,
}) => {
  await findPlatformQuestion(questionId);

  const testCase = await QuestionTestCase.findOne({
    where: {
      id: testCaseId,
      questionId,
    },
  });

  if (!testCase) {
    throw new AppError('Test case not found', 404);
  }

  const updatedType = type ?? testCase.type;

  const updatedExplanation =
    explanation !== undefined
      ? explanation
      : testCase.explanation;

  if (
    updatedType === 'hidden' &&
    updatedExplanation?.trim()
  ) {
    throw new AppError(
      'Hidden test cases cannot have explanations',
      400,
    );
  }

  const updateData = {};

  if (input !== undefined) updateData.input = input;

  if (expectedOutput !== undefined) {
    updateData.expectedOutput = expectedOutput;
  }

  if (type !== undefined) updateData.type = type;

  if (order !== undefined) updateData.order = order;

  if (explanation !== undefined) {
    updateData.explanation = explanation;
  }

  await testCase.update(updateData);

  return testCase;
};

export const deletePlatformTestCase = async ({
  questionId,
  testCaseId,
}) => {
  await findPlatformQuestion(questionId);

  const testCase = await QuestionTestCase.findOne({
    where: {
      id: testCaseId,
      questionId,
    },
  });

  if (!testCase) {
    throw new AppError('Test case not found', 404);
  }

  await testCase.destroy();

  return testCase;
};
