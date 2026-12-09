
import express from 'express';

import { authenticateUser } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import validationMiddleware from '../middleware/validationMiddleware.js';

import {
  runAssessmentCodeParamsSchema,
  runAssessmentCodeSchema,
} from '../validators/codeExecutionValidator.js';

import {
  runAssessmentCodeController,
} from '../controllers/codeExecutionController.js';

const router = express.Router();

router.use(authenticateUser, authorizeRoles('candidate'));

router.post(
  '/:assessmentId/questions/:assessmentQuestionId/run',
  validationMiddleware(runAssessmentCodeParamsSchema, 'params'),
  validationMiddleware(runAssessmentCodeSchema, 'body'),
  runAssessmentCodeController,
);

export default router;
