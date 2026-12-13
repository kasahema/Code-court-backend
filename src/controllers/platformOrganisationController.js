import {
  getPlatformOrganisations,
  getPlatformOrganisationDetails,
  updatePlatformOrganisationStatus,
} from '../services/index.js';

export const getPlatformOrganisationsController = async (
  req,
  res,
  next,
) => {
  try {
    const organisations = await getPlatformOrganisations();

    return res.status(200).json({
      success: true,
      data: organisations,
    });
  } catch (error) {
    next(error);
  }
};

export const getPlatformOrganisationDetailsController =
  async (req, res, next) => {
    try {
      const { organisationId } = req.params;

      const data = await getPlatformOrganisationDetails({
        organisationId,
      });

      return res.status(200).json({
        success: true,
        data,
      });
    } catch (error) {
      next(error);
    }
  };

export const updatePlatformOrganisationStatusController =
  async (req, res, next) => {
    try {
      const { organisationId } = req.params;
      const { isActive } = req.body;

      const data = await updatePlatformOrganisationStatus({
        organisationId,
        isActive,
      });

      return res.status(200).json({
        success: true,
        message: isActive
          ? 'Organisation activated successfully'
          : 'Organisation deactivated successfully',
        data,
      });
    } catch (error) {
      next(error);
    }
  };
