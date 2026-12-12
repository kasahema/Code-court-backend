
import express from 'express';

import { authenticateUser } from '../middleware/authMiddleware.js';
import validationMiddleware from '../middleware/validationMiddleware.js';

import {createAssessmentSchema} from '../validators/assessmentValidator.js';

import {
  createAssessmentController,
  publishAssessmentController,
  getOrganisationAssessmentsController,
  getOrganisationAssessmentController,
  updateOrganisationAssessmentController,
} from '../controllers/index.js';
import { authorizeOrganisationRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(authenticateUser);

router.post(
  '/:organisationId/assessments',
  authorizeOrganisationRoles('org_admin', 'question_author'),
  validationMiddleware(createAssessmentSchema),
  createAssessmentController,
);

router.get(
  '/:organisationId/assessments/:assessmentId',
  authorizeOrganisationRoles('org_admin', 'question_author'),
  getOrganisationAssessmentController,
);

router.patch(
  '/:organisationId/assessments/:assessmentId',
  authorizeOrganisationRoles('org_admin', 'question_author'),
  updateOrganisationAssessmentController,
);


router.patch(
  '/:organisationId/assessments/:assessmentId/publish',
  authorizeOrganisationRoles('org_admin', 'question_author'),
  publishAssessmentController,
);

router.get('/:organisationId/assessments',
  authorizeOrganisationRoles('org_admin', 'question_author'),
  getOrganisationAssessmentsController,
);

export default router;
