import AppError from '../utils/AppError.js';
import { UniqueConstraintError } from 'sequelize';

import {
  User,
  Organisation,
  OrganisationMember,
} from '../models/index.js';

export const createOrganisation = async ({
  userId,
  name,
  description,
  website,
  email,
}) => {

  if (!userId || !name?.trim() || !website?.trim() || !email?.trim()) {
    throw new AppError(
      'Organisation name, website, and emial are required',
      400,
    );
  }

  const user = await User.findByPk(userId);

  if (!user || !user.isActive) {
    throw new AppError('Invalid or inactive user', 401);
  }

  try {
    return await Organisation.sequelize.transaction(async (transaction) => {
      const organisation = await Organisation.create({
        name: name.trim(),
        description,
        website,
        email,
      }, { transaction });

      await OrganisationMember.create({
        userId: user.id,
        organisationId: organisation.id,
        roles: ['org_admin'],
        status: 'active',
      }, { transaction });

      return organisation;
    });
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      throw new AppError('Organisation name already exists', 409);
    }

    throw error;
  }
};

export const getMyOrganisations = async (userId) => {
  const memberships = await OrganisationMember.findAll({
    where: {
      userId,
      status: 'active',
    },
    include: [
      {
        model: Organisation,
        as: 'organisation',
        where: {
          isActive: true,
        },
        attributes: [
          'id',
          'name',
          'description',
          'website',
          'email',
          'createdAt',
        ],
      },
    ],
  });

  return memberships.map((membership) => ({
    membershipId: membership.id,
    roles: membership.roles,
    organisation: membership.organisation,
  }));
};
