import express from 'express';

import {
  authenticateUser,
} from '../middleware/authMiddleware.js';

import {
  authorizeRoles,
} from '../middleware/roleMiddleware.js';

import {
  getPlatformUsersController,
  getPlatformUserDetailsController,
  updatePlatformUserStatusController,
} from '../controllers/index.js';

const router = express.Router();

router.use(authenticateUser);
router.use(authorizeRoles('platform_admin'));

router.get('/', getPlatformUsersController);
router.get('/:userId', getPlatformUserDetailsController);
router.patch('/:userId/status', updatePlatformUserStatusController);
export default router;
