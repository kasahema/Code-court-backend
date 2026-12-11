import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import { config } from '../../config/config.js';
import logger from '../utils/logger.js';

export const authenticateUser = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token is required',
      });
    }

    const token = authHeader.split(' ')[1];

    const decoded = jwt.verify(token, config.jwt_secret);

    const user = await User.findByPk(decoded.id);

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or inactive user',
      });
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    logger.info('Incoming request details', {
      method: req.method,
      path: req.path,
      originalUrl: req.originalUrl,
      baseUrl: req.baseUrl,
      params: req.params,
      user: req.user?.id,
      role: req.user?.role,
    });

    next();

  } catch (error) {
    if (error.name === 'TokenExpiredError' ||
            error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired authentication token',
      });
    }

    next(error);
  }
};
