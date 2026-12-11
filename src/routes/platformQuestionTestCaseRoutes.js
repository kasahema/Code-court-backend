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
);

router.post(
  '/questions/:questionId/test-cases',
  authorizeRoles('platform_admin'),
  validateMiddleware(createQuestionTestCaseSchema),
  createPlatformTestCaseController,
);

router.get(
  '/questions/:questionId/test-cases',
  authorizeRoles('platform_admin'),
  getPlatformTestCasesController,
);

router.patch(
  '/questions/:questionId/test-cases/:testCaseId',
  authorizeRoles('platform_admin'),
  validateMiddleware(updateQuestionTestCaseSchema),
  updatePlatformTestCaseController,
);

router.delete(
  '/questions/:questionId/test-cases/:testCaseId',
  authorizeRoles('platform_admin'),
  deletePlatformTestCaseController,
);

export default router;
