import { getPlatformDashboard } from '../services/index.js';

export const getPlatformDashboardController = async (
  req,
  res,
  next,
) => {
  try {
    const data = await getPlatformDashboard();

    return res.status(200).json({
      success: true,
      data,
    });

  } catch (error) {
    next(error);
  }
};
