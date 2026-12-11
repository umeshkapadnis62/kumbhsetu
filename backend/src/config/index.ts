import dotenv from 'dotenv';
dotenv.config();

export const CONFIG = {
  PORT: process.env.PORT ? parseInt(process.env.PORT, 10) : 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  DATABASE_URL: process.env.DATABASE_URL || 'file:./dev.db',
  
  // JWT
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || 'kumbhsetu_jwt_access_super_secret_key_2026_dev',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'kumbhsetu_jwt_refresh_super_secret_key_2026_dev',
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || '1d',
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',

  // SMS Gateway Configuration (MSG91 or Fast2SMS)
  MSG91_AUTH_KEY: process.env.MSG91_AUTH_KEY || '',
  MSG91_TEMPLATE_ID: process.env.MSG91_TEMPLATE_ID || '',
  MSG91_SENDER_ID: process.env.MSG91_SENDER_ID || 'KUMBHS',
  FAST2SMS_API_KEY: process.env.FAST2SMS_API_KEY || '',
  SMS_PROVIDER: process.env.SMS_PROVIDER || 'msg91',

  // URLs
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:5173',
  BACKEND_URL: process.env.BACKEND_URL || 'http://localhost:5000',

  // AI Service
  AI_API_KEY: process.env.AI_API_KEY || '',
  AI_PROVIDER: process.env.AI_PROVIDER || 'gemini',

  // Cloudinary
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || '',
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || '',
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || '',
};

export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  DEPARTMENT_ADMIN: 'DEPARTMENT_ADMIN',
  SECURITY_OFFICER: 'SECURITY_OFFICER',
  VOLUNTEER: 'VOLUNTEER',
  FAMILY_HEAD: 'FAMILY_HEAD',
  VISITOR: 'VISITOR',
} as const;

export type UserRole = keyof typeof ROLES;

export const DEPARTMENTS = {
  REGISTRATION: 'REGISTRATION',
  SECURITY: 'SECURITY',
  EMERGENCY: 'EMERGENCY',
  MEDICAL: 'MEDICAL',
  COMPLAINT: 'COMPLAINT',
  LOST_FOUND: 'LOST_FOUND',
  EVENT_INFO: 'EVENT_INFO',
} as const;

export type DepartmentType = keyof typeof DEPARTMENTS;
