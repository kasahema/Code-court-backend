import express from 'express';

import {authenticateUser} from '../middleware/authMiddleware.js';
import {authorizeOrganisationRoles} from '../middleware/roleMiddleware.js';
import {
  getReviewAssessmentsController,
  getAssessmentCandidatesController,
  getAssessmentIntegrityEventsController,
  getCandidateReviewController,
  updateReviewerNotesController,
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

router.get(
  '/:organisationId/reviews/assessments/:assessmentId/attempts/:attemptId/integrity-events',

  authorizeOrganisationRoles('org_admin', 'reviewer'),

  getAssessmentIntegrityEventsController,
);

router.get(
  '/:organisationId/reviews/assessments/:assessmentId/attempts/:attemptId',
  authorizeOrganisationRoles(
    'org_admin',
    'reviewer',
  ),
  getCandidateReviewController,
);

router.patch(
  '/:organisationId/reviews/assessments/:assessmentId/attempts/:attemptId/review-notes',
  authorizeOrganisationRoles('org_admin','reviewer'),
  updateReviewerNotesController,
);

export default router;
