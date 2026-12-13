import {
  Organisation,
  OrganisationMember,
  Assessment,
  User,
} from '../models/index.js';
import AppError from '../utils/AppError.js';

export const getPlatformOrganisations = async () => {
  const [organisations, memberCounts, assessmentCounts] =
    await Promise.all([
      Organisation.findAll({
        attributes: [
          'id',
          'name',
          'email',
          'description',
          'website',
          'isActive',
          'createdAt',
        ],
        order: [['createdAt', 'DESC']],
        raw: true,
      }),

      OrganisationMember.count({
        group: ['organisationId'],
        where: {
          status: 'active',
        },
      }),

      Assessment.count({
        group: ['organisationId'],
      }),
    ]);

  const memberCountMap = new Map(
    memberCounts.map((item) => [
      item.organisationId,
      Number(item.count),
    ]),
  );

  const assessmentCountMap = new Map(
    assessmentCounts.map((item) => [
      item.organisationId,
      Number(item.count),
    ]),
  );

  return organisations.map((organisation) => ({
    ...organisation,
    totalMembers:
      memberCountMap.get(organisation.id) || 0,
    totalAssessments:
      assessmentCountMap.get(organisation.id) || 0,
  }));
};

export const getPlatformOrganisationDetails = async ({
  organisationId,
}) => {
  const organisation = await Organisation.findByPk(
    organisationId,
    {
      attributes: [
        'id',
        'name',
        'email',
        'description',
        'website',
        'isActive',
        'createdAt',
      ],
    },
  );

  if (!organisation) {
    throw new AppError('Organisation not found', 404);
  }

  const [members, assessments] = await Promise.all([
    OrganisationMember.findAll({
      where: {
        organisationId,
      },
      attributes: [
        'id',
        'userId',
        'roles',
        'status',
        'createdAt',
      ],
      include: [
        {
          model: User,
          as: 'user',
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

    Assessment.findAll({
      where: {
        organisationId,
      },
      attributes: [
        'id',
        'title',
        'status',
        'opensAt',
        'closesAt',
        'durationMinutes',
        'timeZone',
        'allowedLanguages',
        'createdAt',
      ],
      order: [['createdAt', 'DESC']],
    }),
  ]);

  return {
    organisation,
    statistics: {
      totalMembers: members.length,

      activeMembers: members.filter(
        (member) => member.status === 'active',
      ).length,

      totalAssessments: assessments.length,

      publishedAssessments: assessments.filter(
        (assessment) => assessment.status === 'published',
      ).length,
    },
    members,
    assessments,
  };
};

export const updatePlatformOrganisationStatus = async ({
  organisationId,
  isActive,
}) => {
  const organisation = await Organisation.findByPk(
    organisationId,
  );

  if (!organisation) {
    throw new AppError('Organisation not found', 404);
  }

  await organisation.update({
    isActive,
  });

  return {
    id: organisation.id,
    name: organisation.name,
    isActive: organisation.isActive,
  };
};
