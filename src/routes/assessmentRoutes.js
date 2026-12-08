
import express from 'express';

import { authenticateUser } from '../middleware/authMiddleware.js';
import validationMiddleware from '../middleware/validationMiddleware.js';

import {
  createAssessmentSchema,
} from '../validators/assessmentValidator.js';

import {
  createAssessmentController,
} from '../controllers/index.js';

const router = express.Router();

router.use(authenticateUser);

router.post(
  '/:organisationId/assessments',
  validationMiddleware(createAssessmentSchema),
  createAssessmentController,
);

export default router;
