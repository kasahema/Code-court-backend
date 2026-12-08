
import express from 'express';

import { authenticateUser } from '../middleware/authMiddleware.js';

import {
  addAssessmentQuestionController,
  getAssessmentQuestionsController,
  removeAssessmentQuestionController,
} from '../controllers/index.js';

const router = express.Router();

router.use(authenticateUser);
router.post(
  '/:organisationId/assessments/:assessmentId/questions',
  addAssessmentQuestionController,
);

router.get(
  '/:organisationId/assessments/:assessmentId/questions',
  getAssessmentQuestionsController,
);

router.delete(
  '/:organisationId/assessments/:assessmentId/questions/:assessmentQuestionId',
  removeAssessmentQuestionController,
);

export default router;
