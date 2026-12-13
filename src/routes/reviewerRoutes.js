import express from 'express';

import {authenticateUser} from '../middleware/authMiddleware.js';

import {
  authorizeOrganisationRoles,
} from '../middleware/roleMiddleware.js';

import {
  getReviewAssessmentsController,
  getAssessmentCandidatesController,
} from '../controllers/index.js';

const router = express.Router();

router.use(authenticateUser);

router.get(
  '/:organisationId/reviews/assessments',
  authorizeOrganisationRoles('org_admin', 'reviewer'),
  getReviewAssessmentsController,
);

router.get(
  '/:organisationId/reviews/assessments/:assessmentId/candidates',
  authorizeOrganisationRoles('org_admin', 'reviewer'),
  getAssessmentCandidatesController,
);

export default router;
