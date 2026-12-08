
import { Op } from 'sequelize';
import {
  Assessment,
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
