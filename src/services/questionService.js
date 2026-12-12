import { Op } from 'sequelize';

import { Question, Organisation, OrganisationMember, QuestionTestCase } from '../models/index.js';
import AppError from '../utils/AppError.js';

const allowedRoles = ['org_admin', 'question_author'];

export const createQuestion = async ({
  organisationId,
  userId,
  title,
  description,
  difficulty,
  inputFormat,
  outputFormat,
  constraints,
  marks,
  topicTags,
  supportedLanguages,
}) => {
  if (!organisationId || !userId) {
    throw new AppError('Organisation and user are required', 400);
  }

  if (!title?.trim() || !description?.trim()) {
    throw new AppError('Title and description are required', 400);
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

  const membership = await OrganisationMember.findOne({
    where: {
      organisationId,
      userId,
      status: 'active',
      roles: {
        [Op.overlap]: allowedRoles,
      },
    },
  });

  if (!membership) {
    throw new AppError(
      'You do not have permission to create questions in this organisation',
      403,
    );
  }

  const question = await Question.create({
    organisationId,
    createdByUserId: userId,
    title: title.trim(),
    description: description.trim(),
    difficulty,
    inputFormat,
    outputFormat,
    constraints,
    marks,
    topicTags,
    supportedLanguages,
    visibility: 'private',
    status: 'draft',
  });

  return question;
};

export const getOrganisationQuestions = async ({ organisationId, userId }) => {
  if (!organisationId || !userId) {
    throw new AppError('Organisation and user are required', 400);
  }

  const membership = await OrganisationMember.findOne({
    where: {
      organisationId,
      userId,
      status: 'active',
      roles: {
        [Op.overlap]: allowedRoles,
      },
    },
  });

  if (!membership) {
    throw new AppError(
      'You do not have access to this organisation\'s questions',
      403,
    );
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

  const questions = await Question.findAll({
    where: {
      organisationId,
      visibility: 'private',
    },
    order: [['createdAt', 'DESC']],
  });

  return questions;
};

export const getOrganisationQuestion = async ({
  organisationId,
  questionId,
}) => {
  const question = await Question.findOne({
    where: {
      id: questionId,
      organisationId,
      visibility: 'private',
    },
  });

  if (!question) {
    throw new AppError('Question not found', 404);
  }

  return question;
};

export const updateOrganisationQuestion = async ({
  organisationId,
  questionId,
  title,
  description,
  difficulty,
  inputFormat,
  outputFormat,
  constraints,
  marks,
  topicTags,
  supportedLanguages,
}) => {

  const [updatedCount, updatedQuestions] =
    await Question.update(
      {
        title: title?.trim(),
        description: description?.trim(),
        difficulty,
        inputFormat: inputFormat?.trim(),
        outputFormat: outputFormat?.trim(),
        constraints: constraints?.trim(),
        marks,
        topicTags: [...new Set(
          topicTags?.map((tag) => tag.trim()),
        )],
        supportedLanguages: [...new Set(supportedLanguages)],
      },
      {
        where: {
          id: questionId,
          organisationId,
          visibility: 'private',
          status: 'draft',
        },
        returning: true,
      },
    );

  if (updatedCount === 0) {
    const question = await getOrganisationQuestion({
      organisationId,
      questionId,
    });

    if (question.status !== 'draft') {
      throw new AppError('Only draft questions can be edited', 400);
    }

    throw new AppError('Question could not be updated. Please retry',409);
  }

  return updatedQuestions[0];
};

export const publishQuestion = async ({
  organisationId,
  questionId,
  userId,
}) => {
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

  if (!membership) {
    throw new AppError('You do not have permission to publish questions', 403);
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
    throw new AppError('Only draft questions can be published', 400);
  }
  if (
    !Array.isArray(question.supportedLanguages) ||
    question.supportedLanguages.length === 0
  ) {
    throw new AppError('Add at least one supported programming language', 400);
  }

  const testCases = await QuestionTestCase.findAll({
    where: {
      questionId,
    },
    attributes: ['id', 'type'],
  });

  const hasVisibleTestCase = testCases.some(
    (testCase) => testCase.type === 'visible',
  );

  const hasHiddenTestCase = testCases.some(
    (testCase) => testCase.type === 'hidden',
  );

  if (!hasVisibleTestCase || !hasHiddenTestCase) {
    throw new AppError('A question must have at least one visible and one hidden test case',400);
  }

  await question.update({
    status: 'published',
  });

  return question;
};

export const deleteOrganisationQuestion = async ({
  organisationId,
  questionId,
  userId,
}) => {
  const organisation = await Organisation.findOne({
    where: {
      id: organisationId,
      isActive: true,
    },
  });

  if (!organisation) {
    throw new AppError('Organisation not found', 404);
  }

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

  if (!membership) {
    throw new AppError('You do not have permission to remove questions', 403);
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

  await question.destroy();

  return question;
};

