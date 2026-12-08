import express from 'express';

import { authenticateUser } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import validateMiddleware from '../middleware/validationMiddleware.js';

import {
  createPlatformTestCaseController,
  getPlatformTestCasesController,
  updatePlatformTestCaseController,
  deletePlatformTestCaseController,
} from '../controllers/index.js';

import {
  createQuestionTestCaseSchema,
  updateQuestionTestCaseSchema,
} from '../validators/questionTestCaseValidator.js';

const router = express.Router();

router.use(
  authenticateUser,
  authorizeRoles('platform_admin'),
);

router.post(
  '/questions/:questionId/test-cases',
  validateMiddleware(createQuestionTestCaseSchema),
  createPlatformTestCaseController,
);

router.get(
  '/questions/:questionId/test-cases',
  getPlatformTestCasesController,
);

router.patch(
  '/questions/:questionId/test-cases/:testCaseId',
  validateMiddleware(updateQuestionTestCaseSchema),
  updatePlatformTestCaseController,
);

router.delete(
  '/questions/:questionId/test-cases/:testCaseId',
  deletePlatformTestCaseController,
);

export default router;
