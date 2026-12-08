import express from 'express';
import {
  createAssessmentInvitationController,
  getAssessmentInvitationsController,
} from '../controllers/index.js';
import { authenticateUser } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateUser);

router.post(
  '/:organisationId/assessments/:assessmentId/invitations',
  createAssessmentInvitationController,
);

router.get(
  '/:organisationId/assessments/:assessmentId/invitations',
  getAssessmentInvitationsController,
);

export default router;
