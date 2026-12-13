import express from 'express';

import {
  getPlatformDashboardController,
} from '../controllers/index.js';

import {
  authenticateUser,
} from '../middleware/authMiddleware.js';

import {
  authorizeRoles,
} from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get(
  '/',
  authenticateUser,
  authorizeRoles('platform_admin'),
  getPlatformDashboardController,
);

export default router;
