import express from 'express';
import { getCandidateAssessmentInvitationsController } from '../controllers/index.js';
import { authenticateUser } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get(
  '/invitations',
  authenticateUser,
  authorizeRoles('candidate'),
  getCandidateAssessmentInvitationsController,
);

export default router;
