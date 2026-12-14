import { Organisation, OrganisationMember, User } from '../models/index.js';
import { Op } from 'sequelize';
import AppError from '../utils/AppError.js';

export const getOrganisationMembers = async ({
  organisationId,
  requestingUserId,
}) => {
  if (!organisationId || !requestingUserId) {
    throw new AppError('Organisation ID is required', 400);
  }

  const requestingMembership = await OrganisationMember.findOne({
    where: {
      organisationId,
      userId: requestingUserId,
      status: 'active',
    },
  });

  if (!requestingMembership) {
    throw new AppError(
      'You are not an active member of this organisation',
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

  const members = await OrganisationMember.findAll({
    where: {
      organisationId,
      status: 'active',
    },
    attributes: [
      'id',
      'userId',
      'organisationId',
      'roles',
      'status',
      'createdAt',
    ],
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['id', 'name', 'email'],
      },
    ],
    order: [['createdAt', 'ASC']],
  });

  return members;
};

export const updateOrganisationMemberRole = async ({
  organisationId,
  membershipId,
  requestingUserId,
  newRoles,
}) => {
  const allowedRoles = [
    'org_admin',
    'question_author',
    'reviewer',
  ];

  if (
    !Array.isArray(newRoles) ||
    newRoles.length === 0 ||
    newRoles.some((role) => !allowedRoles.includes(role))
  ) {
    throw new AppError('Invalid organisation roles', 400);
  }

  const uniqueRoles = [...new Set(newRoles)];

  return await Organisation.sequelize.transaction(
    async (transaction) => {
      const organisation = await Organisation.findOne({
        where: {
          id: organisationId,
          isActive: true,
        },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!organisation) {
        throw new AppError('Organisation not found', 404);
      }

      const adminMembership = await OrganisationMember.findOne({
        where: {
          organisationId,
          userId: requestingUserId,
          roles: {
            [Op.contains]: ['org_admin'],
          },
          status: 'active',
        },
        transaction,
      });

      if (!adminMembership) {
        throw new AppError('Permission denied', 403);
      }

      const targetMembership = await OrganisationMember.findOne({
        where: {
          id: membershipId,
          organisationId,
          status: 'active',
        },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!targetMembership) {
        throw new AppError('Member not found', 404);
      }

      if (
        targetMembership.roles.includes('org_admin') &&
        !uniqueRoles.includes('org_admin')
      ) {
        const adminCount = await OrganisationMember.count({
          where: {
            organisationId,
            roles: {
              [Op.contains]: ['org_admin'],
            },
            status: 'active',
          },
          transaction,
        });

        if (adminCount <= 1) {
          throw new AppError('Cannot remove the last organisation administrator',400);
        }
      }

      await targetMembership.update(
        { roles: uniqueRoles },
        { transaction },
      );

      return {
        membershipId: targetMembership.id,
        userId: targetMembership.userId,
        organisationId: targetMembership.organisationId,
        roles: targetMembership.roles,
        status: targetMembership.status,
      };
    },
  );
};

export const removeOrganisationMember = async ({
  organisationId,
  membershipId,
  requestingUserId,
}) => {
  if (!organisationId || !membershipId || !requestingUserId) {
    throw new AppError('All fields are required', 400);
  }

  return await Organisation.sequelize.transaction(async (transaction) => {
    const organisation = await Organisation.findOne({
      where: {
        id: organisationId,
        isActive: true,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!organisation) {
      throw new AppError('Organisation not found', 404);
    }
    const adminMembership = await OrganisationMember.findOne({
      where: {
        organisationId,
        userId: requestingUserId,
        roles: {
          [Op.contains]: ['org_admin'],
        },
        status: 'active',
      },
      transaction,
    });

    if (!adminMembership) {
      throw new AppError('Only organisation administrators can remove members',403);
    }

    const targetMembership = await OrganisationMember.findOne({
      where: {
        id: membershipId,
        organisationId,
        status: 'active',
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!targetMembership) {
      throw new AppError('Organisation member not found', 404);
    }

    if (targetMembership.roles.includes('org_admin')) {
      const adminCount = await OrganisationMember.count({
        where: {
          organisationId,
          status: 'active',
          roles: {
            [Op.contains]: ['org_admin'],
          },
        },
        transaction,
      });

      if (adminCount <= 1) {
        throw new AppError('You cannot remove the last organisation administrator',400);
      }
    }

    await targetMembership.destroy({ transaction });

    return {
      membershipId: targetMembership.id,
      userId: targetMembership.userId,
      organisationId: targetMembership.organisationId,
      message: 'Member removed successfully',
    };
  });
};
