import { getPlatformUsers, getPlatformUserDetails, updatePlatformUserStatus} from '../services/index.js';

export const getPlatformUsersController = async (
  req,
  res,
  next,
) => {
  try {
    const users = await getPlatformUsers();

    return res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

export const getPlatformUserDetailsController = async (
  req,
  res,
  next,
) => {
  try {
    const { userId } = req.params;

    const data = await getPlatformUserDetails({
      userId,
    });

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const updatePlatformUserStatusController = async (
  req,
  res,
  next,
) => {
  try {
    const { userId } = req.params;
    const { isActive } = req.body;

    const data = await updatePlatformUserStatus({
      userId,
      adminUserId: req.user.id,
      isActive,
    });

    return res.status(200).json({
      success: true,
      message: isActive
        ? 'User activated successfully'
        : 'User deactivated successfully',
      data,
    });
  } catch (error) {
    next(error);
  }
};
