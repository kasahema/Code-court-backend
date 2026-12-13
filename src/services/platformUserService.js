import {
  User,
  Organisation,
  OrganisationMember,
  Submission,
  AssessmentAttempt,
} from '../models/index.js';
import AppError from '../utils/AppError.js';

export const getPlatformUsers = async () => {
  return User.findAll({
    attributes: [
      'id',
      'name',
      'email',
      'role',
      'isActive',
      'createdAt',
    ],
    order: [
      ['createdAt', 'DESC'],
      ['id', 'ASC'],
    ],
  });
};

export const getPlatformUserDetails = async ({ userId }) => {
  const user = await User.findByPk(userId, {
    attributes: [
      'id',
      'name',
      'email',
      'role',
      'isActive',
      'createdAt',
      'updatedAt',
    ],
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  const [
    memberships,
    totalPracticeSubmissions,
    totalAssessmentAttempts,
  ] = await Promise.all([
    OrganisationMember.findAll({
      where: { userId },
      attributes: [
        'id',
        'organisationId',
        'roles',
        'status',
        'createdAt',
      ],
      include: [
        {
          model: Organisation,
          as: 'organisation',
          attributes: [
            'id',
            'name',
            'email',
            'isActive',
          ],
        },
      ],
      order: [['createdAt', 'DESC']],
    }),

    Submission.count({
      where: { userId },
    }),

    AssessmentAttempt.count({
      where: {
        candidateUserId: userId,
      },
    }),
  ]);

  return {
    user,
    memberships,
    statistics: {
      totalOrganisations: memberships.length,
      activeMemberships: memberships.filter(
        (membership) => membership.status === 'active',
      ).length,

      totalPracticeSubmissions,
      totalAssessmentAttempts,
    },
  };
};

export const updatePlatformUserStatus = async ({
  userId,
  adminUserId,
  isActive,
}) => {
  if (userId === adminUserId) {
    throw new AppError(
      'You cannot deactivate your own account',
      403,
    );
  }

  const user = await User.findByPk(userId);

  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (user.role === 'platform_admin') {
    throw new AppError(
      'Cannot modify a platform administrator account',
      403,
    );
  }

  await user.update({
    isActive,
  });

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    isActive: user.isActive,
  };
};
