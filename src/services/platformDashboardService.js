import {
  User,
  Organisation,
  Question,
  Assessment,
  AssessmentAttempt,
} from '../models/index.js';

export const getPlatformDashboard = async () => {
  const [
    totalUsers,
    totalCandidates,
    totalOrganisations,
    activeOrganisations,
    totalPublicQuestions,
    publishedPublicQuestions,
    totalAssessments,
    publishedAssessments,
    totalAttempts,
  ] = await Promise.all([
    User.count(),

    User.count({
      where: {
        role: 'candidate',
      },
    }),

    Organisation.count(),

    Organisation.count({
      where: {
        isActive: true,
      },
    }),

    Question.count({
      where: {
        visibility: 'public',
      },
    }),

    Question.count({
      where: {
        visibility: 'public',
        status: 'published',
      },
    }),

    Assessment.count(),

    Assessment.count({
      where: {
        status: 'published',
      },
    }),

    AssessmentAttempt.count(),
  ]);

  return {
    totalUsers,
    totalCandidates,
    totalOrganisations,
    activeOrganisations,
    totalPublicQuestions,
    publishedPublicQuestions,
    totalAssessments,
    publishedAssessments,
    totalAttempts,
  };
};
