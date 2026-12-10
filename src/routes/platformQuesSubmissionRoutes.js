
import { Router } from 'express';

import {
  submitPlatformQuesCodeController,
  getPlatformQuesSubmissionHistoryController,
  getPlatformQuesSubmissionDetailsController,
} from '../controllers/index.js';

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

export default router;
