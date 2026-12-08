
import { Op } from 'sequelize';
import {
  Assessment,
  AssessmentQuestion,
  Question,
  Organisation,
  OrganisationMember,
} from '../models/index.js';
import AppError from '../utils/AppError.js';

export const createAssessment = async ({
  organisationId,
  userId,
  title,
  instructions,
  opensAt,
  closesAt,
  durationMinutes,
  allowedLanguages,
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
      role: {
        [Op.in]: ['org_admin', 'question_author'],
      },
    },
  });

  if (!membership) {
    throw new AppError(
      'You do not have permission to create assessments',
      403,
    );
  }

  const assessment = await Assessment.create({
    organisationId,
    createdByUserId: userId,
    title,
    instructions,
    opensAt,
    closesAt,
    durationMinutes,
    timeZone: 'Asia/Kolkata',
    allowedLanguages,
    status: 'draft',
  });

  return assessment;
};

export const publishAssessment = async ({
  organisationId,
  assessmentId,
  userId,
}) => {
  return await Assessment.sequelize.transaction(async (transaction) => {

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
          [Op.in]: ['org_admin', 'question_author'],
        },
      },
      transaction,
    });

    if (!membership) {
      throw new AppError(
        'You do not have permission to publish assessments',
        403,
      );
    }

    const assessment = await Assessment.findOne({
      where: {
        id: assessmentId,
        organisationId,
        status: 'draft',
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!assessment) {
      throw new AppError('Draft assessment not found', 404);
    }

    const assessmentQuestions = await AssessmentQuestion.findAll({
      where: {
        assessmentId,
      },
      attributes: ['questionId'],
      transaction,
    });

    if (assessmentQuestions.length === 0) {
      throw new AppError( 'Add at least one question before publishing the assessment', 400);
    }

    const questionIds = assessmentQuestions.map(
      (item) => item.questionId,
    );

    const publishedQuestions = await Question.findAll({
      where: {
        id: {
          [Op.in]: questionIds,
        },
        organisationId,
        status: 'published',
      },
      attributes: ['id', 'supportedLanguages'],
      transaction,
    });

    if (publishedQuestions.length !== assessmentQuestions.length) {
      throw new AppError(
        'One or more selected questions are no longer available',
        400,
      );
    }

    await assessment.update(
      {
        status: 'published',
      },
      { transaction },
    );

    return assessment;
  });
};
