import express from 'express';

import {
  authenticateUser,
} from '../middleware/authMiddleware.js';

import {
  authorizeRoles,
} from '../middleware/roleMiddleware.js';

import {
  getPlatformOrganisationsController,
  getPlatformOrganisationDetailsController,
  updatePlatformOrganisationStatusController,
} from '../controllers/index.js';

const router = express.Router();

router.use(authenticateUser);
router.use(authorizeRoles('platform_admin'));

router.get('/', getPlatformOrganisationsController);

router.get(
  '/:organisationId',
  getPlatformOrganisationDetailsController,
);
router.patch(
  '/:organisationId/status',
  updatePlatformOrganisationStatusController,
);

export default router;
