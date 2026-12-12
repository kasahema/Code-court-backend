import { Op } from 'sequelize';
import AppError from '../utils/AppError.js';
import {
  Assessment,
  AssessmentQuestion,
  Organisation,
  OrganisationMember,
  Question,
} from '../models/index.js';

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
      roles: {
        [Op.overlap]: allowedRoles,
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
}) => {
  const assessment = await Assessment.findOne({
    where: {
      id: assessmentId,
      organisationId,
    },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

  if (!assessment) {
    throw new AppError('Assessment not found', 404);
  }

  if (assessment.status !== 'draft') {
    throw new AppError('Only draft assessments can be modified',400);
  }

  return assessment;
};

export const addQuestionToAssessment = async ({
  organisationId,
  assessmentId,
  questionId,
  userId,
  marks,
}) => {
  return await Assessment.sequelize.transaction(
    async (transaction) => {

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
      });

      const question = await Question.findOne({
        where: {
          id: questionId,
          organisationId,
          visibility: 'private',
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

      const isCompatible = assessment.allowedLanguages.every(
        (language) =>
          question.supportedLanguages.includes(language),
      );

      if (!isCompatible) {
        throw new AppError(
          'Question does not support all assessment languages',
          400,
        );
      }

      const existingQuestion =
        await AssessmentQuestion.findOne({
          where: {
            assessmentId,
            questionId,
          },
          transaction,
        });

      if (existingQuestion) {
        throw new AppError('This question has already been added',409);
      }

      const questionMarks = marks ?? question.marks;

      if (
        !Number.isInteger(questionMarks) || questionMarks < 1) {
        throw new AppError('Invalid question marks', 400);
      }

      const highestOrder = await AssessmentQuestion.max(
        'order',
        {
          where: { assessmentId },
          transaction,
        },
      );

      return await AssessmentQuestion.create(
        {
          assessmentId,
          questionId,
          order: (highestOrder || 0) + 1,
          marks: questionMarks,
        },
        { transaction },
      );
    },
  );
};

export const getAssessmentQuestions = async ({
  organisationId,
  assessmentId,
  userId,
}) => {
  await ensureOrganisationMembership({
    organisationId,
    userId,
    allowedRoles: [
      'org_admin',
      'question_author',
      'reviewer',
    ],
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
    attributes: [
      'id',
      'assessmentId',
      'questionId',
      'order',
      'marks',
    ],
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
    order: [
      ['order', 'ASC'],
      ['id', 'ASC'],
    ],
  });
};

export const updateAssessmentQuestion = async ({
  organisationId,
  assessmentId,
  assessmentQuestionId,
  userId,
  marks,
  order,
}) => {
  return await Assessment.sequelize.transaction(
    async (transaction) => {

      await ensureOrganisationMembership({
        organisationId,
        userId,
        allowedRoles: ['org_admin', 'question_author'],
        transaction,
      });

      await findDraftAssessment({
        organisationId,
        assessmentId,
        transaction,
      });

      const questions = await AssessmentQuestion.findAll({
        where: { assessmentId },
        order: [
          ['order', 'ASC'],
          ['id', 'ASC'],
        ],
        transaction,
      });

      const currentIndex = questions.findIndex(
        (question) => question.id === assessmentQuestionId,
      );

      if (currentIndex === -1) {
        throw new AppError(
          'Question not found in this assessment',
          404,
        );
      }

      if (
        !Number.isInteger(marks) || marks < 1
      ) {
        throw new AppError('Invalid question marks', 400);
      }

      if (
        !Number.isInteger(order) ||
        order < 1 ||
        order > questions.length
      ) {
        throw new AppError('Invalid question position', 400);
      }

      const [selectedQuestion] = questions.splice(
        currentIndex,
        1,
      );

      questions.splice(order - 1, 0, selectedQuestion);

      for (let i = 0; i < questions.length; i++) {
        const question = questions[i];

        await question.update(
          {
            order: i + 1,
            marks:
              question.id === assessmentQuestionId
                ? marks
                : question.marks,
          },
          { transaction },
        );
      }

      return selectedQuestion;
    },
  );
};

export const removeQuestionFromAssessment = async ({
  organisationId,
  assessmentId,
  assessmentQuestionId,
  userId,
}) => {
  return await Assessment.sequelize.transaction(
    async (transaction) => {

      await ensureOrganisationMembership({
        organisationId,
        userId,
        allowedRoles: ['org_admin', 'question_author'],
        transaction,
      });

      await findDraftAssessment({
        organisationId,
        assessmentId,
        transaction,
      });

      const assessmentQuestion =
        await AssessmentQuestion.findOne({
          where: {
            id: assessmentQuestionId,
            assessmentId,
          },
          transaction,
        });

      if (!assessmentQuestion) {
        throw new AppError('Question not found in this assessment',404);
      }

      await assessmentQuestion.destroy({ transaction });

      const remainingQuestions =
        await AssessmentQuestion.findAll({
          where: { assessmentId },
          order: [
            ['order', 'ASC'],
            ['id', 'ASC'],
          ],
          transaction,
        });

      for (let i = 0; i < remainingQuestions.length; i++) {
        await remainingQuestions[i].update(
          { order: i + 1 },
          { transaction },
        );
      }

      return {
        id: assessmentQuestion.id,
        questionId: assessmentQuestion.questionId,
      };
    },
  );
};
