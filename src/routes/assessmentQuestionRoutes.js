import express from 'express';
import { authenticateUser } from '../middleware/authMiddleware.js';
import {
  authorizeOrganisationRoles,
} from '../middleware/roleMiddleware.js';
import validateMiddleware from '../middleware/validationMiddleware.js';
import {
  addAssessmentQuestionSchema,
  updateAssessmentQuestionSchema,
} from '../validators/assessmentQuestionValidator.js';
import {
  addAssessmentQuestionController,
  getAssessmentQuestionsController,
  updateAssessmentQuestionController,
  removeAssessmentQuestionController,
} from '../controllers/index.js';

const router = express.Router();

router.use(authenticateUser);

router.get(
  '/:organisationId/assessments/:assessmentId/questions',
  authorizeOrganisationRoles(
    'org_admin',
    'question_author',
    'reviewer',
  ),
  getAssessmentQuestionsController,
);

router.post(
  '/:organisationId/assessments/:assessmentId/questions',
  authorizeOrganisationRoles('org_admin', 'question_author'),
  validateMiddleware(addAssessmentQuestionSchema),
  addAssessmentQuestionController,
);

router.patch(
  '/:organisationId/assessments/:assessmentId/questions/:assessmentQuestionId',
  authorizeOrganisationRoles('org_admin', 'question_author'),
  validateMiddleware(updateAssessmentQuestionSchema),
  updateAssessmentQuestionController,
);

router.delete(
  '/:organisationId/assessments/:assessmentId/questions/:assessmentQuestionId',
  authorizeOrganisationRoles('org_admin', 'question_author'),
  removeAssessmentQuestionController,
);

export default router;
