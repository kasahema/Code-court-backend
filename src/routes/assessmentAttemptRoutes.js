
import express from 'express';
import {
  getCandidateAssessmentDetailsController,
  startAssessmentAttemptController,
  getAttemptQuestionsController,
  saveAssessmentAnswerController,
  getAssessmentAnswersController,
} from '../controllers/index.js';
import { authenticateUser } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import validationMiddleware from '../middleware/validationMiddleware.js';
import {
  assessmentAnswerParamsSchema,
  getAssessmentAnswersParamsSchema,
  saveAssessmentAnswerSchema,
} from '../validators/assessmentAnswerValidator.js';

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

router.get(
  '/:assessmentId/questions',
  getAttemptQuestionsController,
);

router.put(
  '/:assessmentId/answers/:assessmentQuestionId',
  validationMiddleware(assessmentAnswerParamsSchema, 'params'),
  validationMiddleware(saveAssessmentAnswerSchema, 'body'),
  saveAssessmentAnswerController,
);

router.get(
  '/:assessmentId/answers',
  validationMiddleware(getAssessmentAnswersParamsSchema, 'params'),
  getAssessmentAnswersController,
);
export default router;
