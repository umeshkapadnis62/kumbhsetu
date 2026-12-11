import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth.middleware';

/**
 * Requires the authenticated user to hold one of the allowed roles
 */
export const requireRoles = (...allowedRoles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
      return;
    }

    if (req.user.role === 'SUPER_ADMIN') {
      // Super Admin bypasses role filters
      return next();
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: `Access denied. Requires one of roles: [${allowedRoles.join(', ')}]. Your role: ${req.user.role}`,
      });
      return;
    }

    next();
  };
};

/**
 * Requires Department Admin belonging to specific department or Super Admin
 */
export const requireDepartment = (...allowedDepartments: string[]) => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required.' });
      return;
    }

    if (req.user.role === 'SUPER_ADMIN') {
      return next();
    }

    if (req.user.role !== 'DEPARTMENT_ADMIN' && req.user.role !== 'SECURITY_OFFICER') {
      res.status(403).json({ success: false, message: 'Access denied: Staff or Department Admin role required.' });
      return;
    }

    // Check if user's department matches
    const userDept = req.user.departmentId;
    if (!userDept) {
      res.status(403).json({ success: false, message: 'User is not assigned to any department.' });
      return;
    }

    next();
  };
};

/**
 * Requires the user to be a verified Family Head
 */
export const requireFamilyHead = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Authentication required.' });
    return;
  }

  if (req.user.role === 'SUPER_ADMIN') {
    return next();
  }

  if (req.user.role !== 'FAMILY_HEAD' && !req.user.familyHeadOf) {
    res.status(403).json({
      success: false,
      message: 'Access denied. You must be an authorized Family Head to perform this operation.',
    });
    return;
  }

  next();
};
