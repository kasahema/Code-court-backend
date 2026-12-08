
import { Op } from 'sequelize';

import {
  Assessment,
  AssessmentQuestion,
  Organisation,
  OrganisationMember,
  Question,
} from '../models/index.js';

import AppError from '../utils/AppError.js';

const ensureOrganisationMembership = async ({
  organisationId,
  userId,
  allowedRoles,
  transaction,
}) => {
  const organisation = await Organisation.findOne({
    where: {
      id: organisationId,
      isActive: true,
    },
    transaction,
  });

  if (!organisation) {
    throw new AppError('Organisation not found', 404);
  }

  const membership = await OrganisationMember.findOne({
    where: {
      organisationId,
      userId,
      status: 'active',
      role: {
        [Op.in]: allowedRoles,
      },
    },
    transaction,
  });

  if (!membership) {
    throw new AppError(
      'You do not have permission to manage assessment questions',
      403,
    );
  }
};

const findDraftAssessment = async ({
  organisationId,
  assessmentId,
  transaction,
  lock = false,
}) => {
  const assessment = await Assessment.findOne({
    where: {
      id: assessmentId,
      organisationId,
      status: 'draft',
    },
    transaction,
    ...(lock && transaction
      ? { lock: transaction.LOCK.UPDATE }
      : {}),
  });

  if (!assessment) {
    throw new AppError('Draft assessment not found', 404);
  }

  return assessment;
};

export const addQuestionToAssessment = async ({
  organisationId,
  assessmentId,
  questionId,
  userId,
}) => {
  return await Assessment.sequelize.transaction(async (transaction) => {
    await ensureOrganisationMembership({
      organisationId,
      userId,
      allowedRoles: ['org_admin', 'question_author'],
      transaction,
    });

    const assessment = await findDraftAssessment({
      organisationId,
      assessmentId,
      transaction,
      lock: true,
    });

    if (!assessment) {
      throw new AppError('assesment not found',404);
    }

    const question = await Question.findOne({
      where: {
        id: questionId,
        organisationId,
        status: 'published',
      },
      transaction,
    });

    if (!question) {
      throw new AppError(
        'Published question not found in this organisation',
        404,
      );
    }

    const existingQuestion = await AssessmentQuestion.findOne({
      where: {
        assessmentId,
        questionId,
      },
      transaction,
    });

    if (existingQuestion) {
      throw new AppError(
        'This question has already been added to the assessment',
        409,
      );
    }

    const highestOrder = await AssessmentQuestion.max('order', {
      where: { assessmentId },
      transaction,
    });

    const assessmentQuestion = await AssessmentQuestion.create(
      {
        assessmentId,
        questionId,
        order: highestOrder ? highestOrder + 1 : 1,
        marks: question.marks,
      },
      { transaction },
    );

    return await AssessmentQuestion.findByPk(assessmentQuestion.id, {
      include: [
        {
          model: Question,
          as: 'question',
          attributes: [
            'id',
            'title',
            'description',
            'difficulty',
            'inputFormat',
            'outputFormat',
            'constraints',
            'topicTags',
            'supportedLanguages',
            'marks',
          ],
        },
      ],
      transaction,
    });
  });
};

export const getAssessmentQuestions = async ({
  organisationId,
  assessmentId,
  userId,
}) => {
  await ensureOrganisationMembership({
    organisationId,
    userId,
    allowedRoles: ['org_admin', 'question_author', 'reviewer'],
  });

  const assessment = await Assessment.findOne({
    where: {
      id: assessmentId,
      organisationId,
    },
  });

  if (!assessment) {
    throw new AppError('Assessment not found', 404);
  }

  return await AssessmentQuestion.findAll({
    where: { assessmentId },
    attributes: ['id', 'assessmentId', 'questionId', 'order', 'marks'],
    include: [
      {
        model: Question,
        as: 'question',
        attributes: [
          'id',
          'title',
          'description',
          'difficulty',
          'inputFormat',
          'outputFormat',
          'constraints',
          'topicTags',
          'supportedLanguages',
          'marks',
        ],
      },
    ],
    order: [['order', 'ASC']],
  });
};

export const removeQuestionFromAssessment = async ({
  organisationId,
  assessmentId,
  assessmentQuestionId,
  userId,
}) => {
  await ensureOrganisationMembership({
    organisationId,
    userId,
    allowedRoles: ['org_admin', 'question_author'],
  });

  await findDraftAssessment({
    organisationId,
    assessmentId,
  });

  const assessmentQuestion = await AssessmentQuestion.findOne({
    where: {
      id: assessmentQuestionId,
      assessmentId,
    },
  });

  if (!assessmentQuestion) {
    throw new AppError(
      'Question not found in this assessment',
      404,
    );
  }

  await assessmentQuestion.destroy();

  return {
    id: assessmentQuestion.id,
    questionId: assessmentQuestion.questionId,
  };
};
