
import express from 'express';

import { authenticateUser } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

import {
  submitAssessmentController,
  getCandidateAssessmentResultsController,
} from '../controllers/index.js';

const router = express.Router();

router.use(
  authenticateUser,
  authorizeRoles('candidate'),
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

export default router;
