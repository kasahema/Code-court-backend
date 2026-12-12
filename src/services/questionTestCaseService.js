import {
  Question,
  QuestionTestCase,
  Organisation,
  OrganisationMember,
} from '../models/index.js';

import AppError from '../utils/AppError.js';
import { Op } from 'sequelize';

const canManageQuestions = async ({ organisationId, userId }) => {
  const membership = await OrganisationMember.findOne({
    where: {
      organisationId,
      userId,
      status: 'active',
      roles: {
        [Op.overlap]: ['org_admin', 'question_author'],
      },
    },
  });

  return Boolean(membership);
};

export const createQuestionTestCase = async ({
  organisationId,
  questionId,
  userId,
  input,
  expectedOutput,
  type,
  explanation,
  order,
}) => {
  if (!organisationId || !questionId || !userId) {
    throw new AppError('Organisation, question and user are required', 400);
  }

  const organisation = await Organisation.findOne({
    where: {
      id: organisationId,
      isActive: true,
    },
  });

  if (!organisation) {
    throw new AppError('Organisation not found or inactive', 404);
  }

  const question = await Question.findOne({
    where: {
      id: questionId,
      organisationId,
    },
  });

  if (!question) {
    throw new AppError('Question not found in this organisation', 404);
  }

  if (question.status !== 'draft') {
    throw new AppError('Test cases can only be added to draft questions', 400);
  }

  const hasPermission = await canManageQuestions({
    organisationId,
    userId,
  });

  if (!hasPermission) {
    throw new AppError('You do not have permission to manage test cases', 403);
  }

  const testCase = await QuestionTestCase.create({
    questionId,
    input,
    expectedOutput,
    type,
    explanation: type === 'visible' ? (explanation ?? null) : null,
    order,
  });

  return testCase;
};

export const getQuestionTestCases = async ({
  organisationId,
  questionId,
  userId,
}) => {
  if (!organisationId || !questionId || !userId) {
    throw new AppError('Required information is missing', 400);
  }

  const hasPermission = await canManageQuestions({
    organisationId,
    userId,
  });

  if (!hasPermission) {
    throw new AppError('You do not have permission to view test cases', 403);
  }

  const question = await Question.findOne({
    where: {
      id: questionId,
      organisationId,
    },
  });

  if (!question) {
    throw new AppError('Question not found', 404);
  }

  const testCases = await QuestionTestCase.findAll({
    where: {
      questionId,
    },
    order: [['order', 'ASC']],
  });

  return testCases;
};

export const updateQuestionTestCase = async ({
  organisationId,
  questionId,
  testCaseId,
  userId,
  input,
  expectedOutput,
  type,
  explanation,
  order,
}) => {
  const hasPermission = await canManageQuestions({
    organisationId,
    userId,
  });

  if (!hasPermission) {
    throw new AppError('You do not have permission to update test cases', 403);
  }

  const question = await Question.findOne({
    where: {
      id: questionId,
      organisationId,
    },
  });

  if (!question) {
    throw new AppError('Question not found', 404);
  }

  if (question.status !== 'draft') {
    throw new AppError('Only draft questions can be edited', 400);
  }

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
    explanation !== undefined ? explanation : testCase.explanation;

  if (updatedType === 'hidden' && updatedExplanation?.trim()) {
    throw new AppError('Hidden test cases cannot have explanations', 400);
  }

  const updateData = {};

  if (input !== undefined) updateData.input = input;
  if (expectedOutput !== undefined) {
    updateData.expectedOutput = expectedOutput;
  }
  if (type !== undefined) updateData.type = type;
  if (explanation !== undefined) {
    updateData.explanation = explanation;
  }
  if (order !== undefined) updateData.order = order;

  await testCase.update(updateData);

  return testCase;
};

export const deleteQuestionTestCase = async ({
  organisationId,
  questionId,
  testCaseId,
  userId,
}) => {
  const hasPermission = await canManageQuestions({
    organisationId,
    userId,
  });

  if (!hasPermission) {
    throw new AppError('You do not have permission to delete test cases', 403);
  }

  const question = await Question.findOne({
    where: {
      id: questionId,
      organisationId,
    },
  });

  if (!question) {
    throw new AppError('Question not found', 404);
  }

  if (question.status !== 'draft') {
    throw new AppError('Only draft questions can be edited', 400);
  }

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
