import express from 'express';

import {
  createOrganisationController,
  getMyOrganisationsController,
  createOrganisationInvitationController,
  acceptOrganisationInvitationController,
  getOrganisationMembersController,
  updateOrganisationMemberRoleController,
  removeOrganisationMemberController,
} from '../controllers/index.js';

import {authenticateUser} from '../middleware/authMiddleware.js';

import {
  authorizeRoles,
  authorizeOrganisationRoles,
} from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(authenticateUser);

router.post(
  '/',
  authorizeRoles('org_admin'),
  createOrganisationController,
);

router.get(
  '/',
  getMyOrganisationsController,
);

router.post(
  '/:organisationId/invitation',
  authorizeOrganisationRoles('org_admin'),
  createOrganisationInvitationController,
);

router.post(
  '/invitations/accept',
  acceptOrganisationInvitationController,
);

router.get(
  '/:organisationId/members',
  authorizeOrganisationRoles('org_admin'),
  getOrganisationMembersController,
);

router.patch(
  '/:organisationId/members/:membershipId/role',
  authorizeOrganisationRoles('org_admin'),
  updateOrganisationMemberRoleController,
);

router.delete('/:organisationId/members/:membershipId',
  removeOrganisationMemberController,
);
export default router;
