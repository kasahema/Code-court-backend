
import express from 'express';

import { authenticateUser } from '../middleware/authMiddleware.js';

import {
  createQuestionController,
  getOrganisationQuestionsController,
  publishQuestionController,
  deleteOrganisationQuestionController,
} from '../controllers/index.js';

const router = express.Router();

router.use(authenticateUser);

router.post(
  '/:organisationId/questions',
  createQuestionController,
);

router.get(
  '/:organisationId/questions',
  getOrganisationQuestionsController,
);

router.patch(
  '/:organisationId/questions/:questionId/publish',
  publishQuestionController,
);

router.delete(
  '/:organisationId/questions/:questionId',
  deleteOrganisationQuestionController,
);

export default router;
