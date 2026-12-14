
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
  restrictClipboard = false,
  trackTabVisibility = false,
  warnOnTabReturn = false,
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
    restrictClipboard,
    trackTabVisibility ,
    warnOnTabReturn,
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
        roles: {
          [Op.overlap]: ['org_admin', 'question_author'],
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

export const getOrganisationAssessments = async ({
  organisationId,
}) => {
  const assessments = await Assessment.findAll({
    where: {
      organisationId,
    },
    order: [['createdAt', 'DESC']],
  });

  return assessments;
};

export const getOrganisationAssessment = async ({
  organisationId,
  assessmentId,
}) => {
  const assessment = await Assessment.findOne({
    where: {
      id: assessmentId,
      organisationId,
    },
  });

  if (!assessment) {
    throw new AppError('Assessment not found', 404);
  }

  return assessment;
};
export const updateOrganisationAssessment = async ({
  organisationId,
  assessmentId,
  title,
  instructions,
  opensAt,
  closesAt,
  durationMinutes,
  allowedLanguages,
  restrictClipboard,
  trackTabVisibility,
  warnOnTabReturn,
}) => {
  return await Assessment.sequelize.transaction(
    async (transaction) => {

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
        throw new AppError('Only draft assessments can be edited',400);
      }

      const assessmentQuestions = await AssessmentQuestion.findAll({
        where: { assessmentId },
        include: [
          {
            model: Question,
            as: 'question',
            attributes: ['id', 'title', 'supportedLanguages'],
          },
        ],
        transaction,
      });

      for (const item of assessmentQuestions) {
        const isCompatible =
        item.question &&
        allowedLanguages.every((language) =>
          item.question.supportedLanguages.includes(language),
        );

        if (!isCompatible) {
          throw new AppError(
            `Question "${item.question?.title || item.questionId}" 
            does not support all selected languages`,
            400,
          );
        }
      }

      await assessment.update(
        {
          title,
          instructions,
          opensAt,
          closesAt,
          durationMinutes,
          allowedLanguages,
          restrictClipboard,
          trackTabVisibility,
          warnOnTabReturn,
        },
        { transaction },
      );

      return assessment;
    },
  );
};
