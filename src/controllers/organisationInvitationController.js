import {
  createOrganisationInvitation,
  acceptOrganisationInvitation,
} from '../services/index.js';

export const createOrganisationInvitationController = async (req, res, next) => {
  try {
    const { organisationId } = req.params;
    const { email, roles } = req.body;

    const result = await createOrganisationInvitation({
      organisationId,
      invitedByUserId: req.user.id,
      email,
      roles,
    });

    return res.status(201).json({
      success: true,
      message: 'Organisation invitation created successfully',
      data: result.invitation,
    });
  } catch (error) {
    next(error);
  }
};

export const acceptOrganisationInvitationController = async (req,res,next) => {
  try {
    const { invitationToken } = req.body;

    const result = await acceptOrganisationInvitation({
      invitationToken,
      userId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: 'Organisation invitation accepted successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
