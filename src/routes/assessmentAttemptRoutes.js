
import express from 'express';
import {
  getCandidateAssessmentDetailsController,
  startAssessmentAttemptController,
} from '../controllers/index.js';
import { authenticateUser } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(authenticateUser, authorizeRoles('candidate'));

router.get(
  '/:assessmentId',
  getCandidateAssessmentDetailsController,
);

router.post(
  '/:assessmentId/start',
  startAssessmentAttemptController,
);

export default router;
