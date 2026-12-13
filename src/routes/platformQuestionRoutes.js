import express from 'express';
import  validateMiddleware  from '../middleware/validationMiddleware.js';
import { authenticateUser } from '../middleware/authMiddleware.js';
import {authorizeRoles} from '../middleware/roleMiddleware.js';
import {
  getPlatformQuestionsQuerySchema,
  createPlatformQuestionSchema,
  updatePlatformQuestionSchema,
  platformQuestionParamsSchema,
} from '../validators/platformQuestionValidator.js';

import {
  getPlatformQuestionsController,
  createPlatformQuestionController,
  publishPlatformQuestionController,
  deletePlatformQuestionController,
  getPlatformQuestionByIdController,
  getAdminPlatformQuestionsController,
  getAdminPlatformQuestionController,
  updatePlatformQuestionController,
} from '../controllers/index.js';

const router = express.Router();

router.use(authenticateUser);

router.get(
  '/',
  validateMiddleware(getPlatformQuestionsQuerySchema, 'query'),
  getPlatformQuestionsController,
);

router.post(
  '/',
  authorizeRoles('platform_admin'),
  validateMiddleware(createPlatformQuestionSchema),
  createPlatformQuestionController,
);

router.get(
  '/admin',
  authorizeRoles('platform_admin'),
  getAdminPlatformQuestionsController,
);

router.get(
  '/admin/:questionId',
  authorizeRoles('platform_admin'),
  validateMiddleware(
    platformQuestionParamsSchema,
    'params',
  ),
  getAdminPlatformQuestionController,
);

router.patch(
  '/admin/:questionId',
  authorizeRoles('platform_admin'),
  validateMiddleware(
    platformQuestionParamsSchema,
    'params',
  ),
  validateMiddleware(updatePlatformQuestionSchema),
  updatePlatformQuestionController,
);
router.patch(
  '/:questionId/publish',
  authorizeRoles('platform_admin'),
  publishPlatformQuestionController,
);

router.delete(
  '/:questionId',
  authorizeRoles('platform_admin'),
  deletePlatformQuestionController,
);

router.get(
  '/:questionId',
  getPlatformQuestionByIdController,
);

export default router;
