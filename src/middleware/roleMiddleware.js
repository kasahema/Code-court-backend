
import {
  Organisation,
  OrganisationMember,
} from '../models/index.js';
import AppError from '../utils/AppError.js';

export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to access this resource',
      });
    }

    next();
  };
};

export const authorizeOrganisationRoles = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      const { organisationId } = req.params;

      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      if (!organisationId) {
        throw new AppError('Organisation ID is required', 400);
      }

      const organisation = await Organisation.findOne({
        where: {
          id: organisationId,
          isActive: true,
        },
      });

      if (!organisation) {
        throw new AppError('Organisation is unavailable or inactive', 404);
      }

      const membership = await OrganisationMember.findOne({
        where: {
          organisationId,
          userId: req.user.id,
          status: 'active',
        },
      });

      if (!membership) {
        throw new AppError(
          'You are not a member of this organisation',
          403,
        );
      }

      const hasPermission = allowedRoles.some(
        (role)=> membership.roles.includes(role),
      );

      if (!hasPermission) {
        throw new AppError(
          'You do not have permission to perform this action',403);
      }

      req.organisationMembership = membership;

      next();
    } catch (error) {
      next(error);
    }
  };
};
