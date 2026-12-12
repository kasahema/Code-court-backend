
import {
  getOrganisationMembers,
  updateOrganisationMemberRole,
  removeOrganisationMember,
} from '../services/index.js';

export const getOrganisationMembersController = async (req,res,next) => {
  try {
    const { organisationId } = req.params;

    const members = await getOrganisationMembers({
      organisationId,
      requestingUserId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: 'Organisation members retrieved successfully',
      data: members,
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrganisationMemberRoleController = async ( req,res,next) => {
  try {
    const { organisationId, membershipId } = req.params;
    const { newRoles } = req.body;

    const result = await updateOrganisationMemberRole({
      organisationId,
      membershipId,
      requestingUserId: req.user.id,
      newRoles,
    });

    return res.status(200).json({
      success: true,
      message: 'Organisation member role updated successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const removeOrganisationMemberController = async (req,res,next) => {
  try {
    const { organisationId, membershipId } = req.params;

    const result = await removeOrganisationMember({
      organisationId,
      membershipId,
      requestingUserId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: 'Organisation member removed successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
