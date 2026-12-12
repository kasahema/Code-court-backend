
import express from 'express';

import { authenticateUser } from '../middleware/authMiddleware.js';
import { authorizeOrganisationRoles } from '../middleware/roleMiddleware.js';

import {
  createQuestionController,
  getOrganisationQuestionsController,
  publishQuestionController,
  deleteOrganisationQuestionController,
  getOrganisationQuestionController,
  updateOrganisationQuestionController,
} from '../controllers/index.js';

const router = express.Router();

router.use(authenticateUser);
router.use(
  '/:organisationId/questions',
  authorizeOrganisationRoles(
    'org_admin',
    'question_author',
  ),
);

router.post(
  '/:organisationId/questions',
  createQuestionController,
);

router.get(
  '/:organisationId/questions',
  getOrganisationQuestionsController,
);
router.get(
  '/:organisationId/questions/:questionId',
  getOrganisationQuestionController,
);

router.patch(
  '/:organisationId/questions/:questionId',
  updateOrganisationQuestionController,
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
