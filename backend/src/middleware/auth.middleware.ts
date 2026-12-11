import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, TokenPayload } from '../utils/jwt';
import prisma from '../config/prisma';

export interface AuthenticatedRequest extends Request {
  user?: TokenPayload & {
    fullName?: string;
    isActive?: boolean;
    familyHeadOf?: any;
  };
}

export const authenticateJwt = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        message: 'Authentication required. Authorization bearer token missing.',
      });
      return;
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token);

    // Verify user is still active in database
    const dbUser = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: {
        familyHeadOf: true,
        department: true,
      },
    });

    if (!dbUser || !dbUser.isActive) {
      res.status(401).json({
        success: false,
        message: 'User account is deactivated or no longer exists.',
      });
      return;
    }

    req.user = {
      userId: dbUser.id,
      phone: dbUser.phone,
      role: dbUser.role,
      departmentId: dbUser.departmentId,
      familyId: dbUser.familyHeadOf?.id || decoded.familyId || null,
      fullName: dbUser.fullName,
      isActive: dbUser.isActive,
      familyHeadOf: dbUser.familyHeadOf,
    };

    next();
  } catch (error: any) {
    res.status(401).json({
      success: false,
      message: 'Invalid or expired session token. Please log in again.',
    });
  }
};
