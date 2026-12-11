import jwt from 'jsonwebtoken';
import { CONFIG } from '../config';

export interface TokenPayload {
  userId: string;
  phone: string;
  role: string;
  departmentId?: string | null;
  familyId?: string | null;
}

export const signAccessToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, CONFIG.JWT_ACCESS_SECRET, {
    expiresIn: CONFIG.JWT_ACCESS_EXPIRES_IN as any,
  });
};

export const signRefreshToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, CONFIG.JWT_REFRESH_SECRET, {
    expiresIn: CONFIG.JWT_REFRESH_EXPIRES_IN as any,
  });
};

export const verifyAccessToken = (token: string): TokenPayload => {
  return jwt.verify(token, CONFIG.JWT_ACCESS_SECRET) as TokenPayload;
};

export const verifyRefreshToken = (token: string): TokenPayload => {
  return jwt.verify(token, CONFIG.JWT_REFRESH_SECRET) as TokenPayload;
};
