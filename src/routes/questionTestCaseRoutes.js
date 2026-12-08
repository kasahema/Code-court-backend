import express from 'express';
import { authenticateUser } from '../middleware/authMiddleware.js';
import validateMiddleware from '../middleware/validationMiddleware.js';
import {
  createQuestionTestCaseSchema,
  updateQuestionTestCaseSchema,
} from '../validators/questionTestCaseValidator.js';
import {
  createQuestionTestCaseController,
  getQuestionTestCasesController,
  updateQuestionTestCaseController,
  deleteQuestionTestCaseController,
} from '../controllers/index.js';

const router = express.Router();

router.use(authenticateUser);

router.post(
  '/:organisationId/questions/:questionId/test-cases',
  validateMiddleware(createQuestionTestCaseSchema),
  createQuestionTestCaseController,
);

router.get(
  '/:organisationId/questions/:questionId/test-cases',
  getQuestionTestCasesController,
);

router.patch(
  '/:organisationId/questions/:questionId/test-cases/:testCaseId',
  validateMiddleware(updateQuestionTestCaseSchema),
  updateQuestionTestCaseController,
);
router.delete(
  '/:organisationId/questions/:questionId/test-cases/:testCaseId',
  deleteQuestionTestCaseController,
);

export default router;
