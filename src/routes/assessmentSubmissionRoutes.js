
import express from 'express';

import { authenticateUser } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

import {
  submitAssessmentController,
  getCandidateAssessmentResultsController,
  recordIntegrityEventController,
} from '../controllers/index.js';

import validationMiddleware from '../middleware/validationMiddleware.js';

import {
  submitQuestionParamsSchema,
  submitQuestionSchema,
} from '../validators/assessmentQuestionSubmissionValidator.js';
import {
  recordIntegrityEventSchema,
} from '../validators/assessmentIntegrityValidator.js';

import {
  submitAssessmentQuestionController,
} from '../controllers/assessmentQuestionSubmissionController.js';

const router = express.Router();

router.use(
  authenticateUser,
  authorizeRoles('candidate'),
);

router.post(
  '/:assessmentId/questions/:assessmentQuestionId/submit',
  validationMiddleware(submitQuestionParamsSchema,'params'),
  validationMiddleware(submitQuestionSchema,'body'),
  submitAssessmentQuestionController,
);

router.post(
  '/:assessmentId/submit',
  submitAssessmentController,
);

router.get(
  '/attempts/:attemptId/results',
  authenticateUser,
  authorizeRoles('candidate'),
  getCandidateAssessmentResultsController,
);

router.post(
  '/:assessmentId/integrity-events',
  authorizeRoles('candidate'),
  validationMiddleware(recordIntegrityEventSchema),
  recordIntegrityEventController,
);
export default router;
