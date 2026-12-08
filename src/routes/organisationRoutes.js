import express from 'express';
import { createOrganisationController,
  getMyOrganisationsController,
  createOrganisationInvitationController,
  acceptOrganisationInvitationController,
  getOrganisationMembersController,
  updateOrganisationMemberRoleController,
} from '../controllers/index.js';
import { authenticateUser } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateUser);

router.post(
  '/',
  createOrganisationController,
);

router.get('/',getMyOrganisationsController);

router.post(
  '/:organisationId/invitation',
  createOrganisationInvitationController,
);
router.post(
  '/invitations/accept',
  acceptOrganisationInvitationController,
);

router.get(
  '/:organisationId/members',
  getOrganisationMembersController,
);
router.patch(
  '/:organisationId/members/:membershipId/role',
  updateOrganisationMemberRoleController,
);

export default router;
