
import { Router } from 'express';

import {
  submitPlatformQuesCodeController,
  getPlatformQuesSubmissionHistoryController,
  getPlatformQuesSubmissionDetailsController,
  runPracticeCodeController,
} from '../controllers/index.js';
import {
  runPracticeCodeParamsSchema,
  runPracticeCodeSchema,
} from '../validators/codeExecutionValidator.js';

import validationMiddleware from '../middleware/validationMiddleware.js';

import { authenticateUser } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticateUser);

router.post(
  '/:questionId/submit',
  submitPlatformQuesCodeController,
);

router.get(
  '/:questionId/submissions',
  getPlatformQuesSubmissionHistoryController,
);

router.get(
  '/submissions/:submissionId',
  getPlatformQuesSubmissionDetailsController,
);

router.post(
  '/:questionId/run',
  validationMiddleware(runPracticeCodeParamsSchema, 'params'),
  validationMiddleware(runPracticeCodeSchema, 'body'),
  runPracticeCodeController,
);

export default router;
