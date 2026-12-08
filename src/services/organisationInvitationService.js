import crypto from 'node:crypto';
import { Op } from 'sequelize';
import { sendOrganisationInvitationEmail } from './emailService.js';
import {
  User,
  Organisation,
  OrganisationMember,
  OrganisationInvitation,
} from '../models/index.js';

import AppError from '../utils/AppError.js';

export const createOrganisationInvitation = async ({
  organisationId,
  invitedByUserId,
  email,
  roles,
}) => {
  if (
    !organisationId ||
    !invitedByUserId ||
    !email ||
    !Array.isArray(roles) ||
    roles.length === 0
  ) {
    throw new AppError(
      'Organisation, email and at least one role are required',
      400,
    );
  }

  const normalizedEmail = email.trim().toLowerCase();

  const allowedRoles = [
    'org_admin',
    'question_author',
    'reviewer',
  ];

  const invalidRoles = roles.filter(
    (role) => !allowedRoles.includes(role),
  );

  if (invalidRoles.length > 0) {
    throw new AppError('Invalid organisation role', 400);
  }

  const uniqueRoles = [...new Set(roles)];

  const result = await Organisation.sequelize.transaction(
    async (transaction) => {
      const organisation = await Organisation.findOne({
        where: {
          id: organisationId,
          isActive: true,
        },
        transaction,
      });

      if (!organisation) {
        throw new AppError('Organisation not found or inactive', 404);
      }

      const adminMembership = await OrganisationMember.findOne({
        where: {
          userId: invitedByUserId,
          organisationId,
          roles: {
            [Op.contains]: ['org_admin'],
          },
          status: 'active',
        },
        transaction,
      });

      if (!adminMembership) {
        throw new AppError(
          'You are not an administrator of this organisation',
          403,
        );
      }

      const existingUser = await User.findOne({
        where: { email: normalizedEmail },
        transaction,
      });

      if (existingUser && !existingUser.isActive) {
        throw new AppError(
          'The invited user\'s account is inactive',
          400,
        );
      }

      if (existingUser) {
        const existingMembership = await OrganisationMember.findOne({
          where: {
            userId: existingUser.id,
            organisationId,
          },
          transaction,
        });

        if (existingMembership) {
          throw new AppError(
            'This user already has a membership in the organisation',
            409,
          );
        }
      }

      const pendingInvitation = await OrganisationInvitation.findOne({
        where: {
          organisationId,
          email: normalizedEmail,
          status: 'pending',
        },
        transaction,
      });

      if (pendingInvitation) {
        if (pendingInvitation.expiresAt > new Date()) {
          throw new AppError(
            'A pending invitation already exists for this email',
            409,
          );
        }

        await pendingInvitation.update(
          { status: 'expired' },
          { transaction },
        );
      }

      const invitationToken = crypto.randomBytes(32).toString('hex');

      const tokenHash = crypto
        .createHash('sha256')
        .update(invitationToken)
        .digest('hex');

      const expiresAt = new Date(
        Date.now() + 7 * 24 * 60 * 60 * 1000,
      );

      const invitation = await OrganisationInvitation.create(
        {
          organisationId,
          invitedByUserId,
          userId: existingUser?.id || null,
          email: normalizedEmail,
          roles: uniqueRoles,
          tokenHash,
          status: 'pending',
          expiresAt,
        },
        { transaction },
      );

      return {
        invitation: {
          id: invitation.id,
          organisationId: invitation.organisationId,
          email: invitation.email,
          roles: invitation.roles,
          status: invitation.status,
          expiresAt: invitation.expiresAt,
          isExistingUser: Boolean(existingUser),
        },
        invitationToken,
        organisationName: organisation.name,
      };
    },
  );

  const inviter = await User.findByPk(invitedByUserId);

  await sendOrganisationInvitationEmail({
    email: result.invitation.email,
    organisationName: result.organisationName,
    inviterName: inviter.name,
    roles: result.invitation.roles,
    invitationToken: result.invitationToken,
  });

  return result;
};


export const acceptOrganisationInvitation = async ({
  invitationToken,
  userId,
}) => {
  if (!invitationToken || !userId) {
    throw new AppError('Invitation token is required', 400);
  }

  const tokenHash = crypto
    .createHash('sha256')
    .update(invitationToken)
    .digest('hex');

  return await Organisation.sequelize.transaction(async (transaction) => {
    const user = await User.findByPk(userId, { transaction });

    if (!user || !user.isActive) {
      throw new AppError('Invalid or inactive user account', 401);
    }

    const invitation = await OrganisationInvitation.findOne({
      where: {
        tokenHash,
        status: 'pending',
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!invitation) {
      throw new AppError(
        'Invalid or already used invitation',
        404,
      );
    }

    if (invitation.expiresAt <= new Date()) {
      await invitation.update(
        { status: 'expired' },
        { transaction },
      );

      throw new AppError('Invitation has expired', 400);
    }

    if (user.email.toLowerCase() !== invitation.email.toLowerCase()) {
      throw new AppError(
        'This invitation was sent to a different email address',
        403,
      );
    }

    const organisation = await Organisation.findOne({
      where: {
        id: invitation.organisationId,
        isActive: true,
      },
      transaction,
    });

    if (!organisation) {
      throw new AppError(
        'Organisation not found or inactive',
        404,
      );
    }

    const existingMembership = await OrganisationMember.findOne({
      where: {
        userId: user.id,
        organisationId: organisation.id,
      },
      transaction,
    });

    if (existingMembership) {
      throw new AppError(
        'You already have a membership in this organisation',
        409,
      );
    }

    const membership = await OrganisationMember.create(
      {
        userId: user.id,
        organisationId: organisation.id,
        role: invitation.role,
        status: 'active',
      },
      { transaction },
    );

    await invitation.update(
      {
        userId: user.id,
        status: 'accepted',
        acceptedAt: new Date(),
      },
      { transaction },
    );

    return {
      membership: {
        id: membership.id,
        organisationId: membership.organisationId,
        role: membership.role,
        status: membership.status,
      },
      organisation: {
        id: organisation.id,
        name: organisation.name,
      },
    };
  });
};
