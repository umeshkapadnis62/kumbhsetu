import rateLimit from 'express-rate-limit';

// Strict limiter for sending OTP (max 5 requests per 10 minutes per IP)
export const otpRequestLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    message: 'Too many OTP requests from this connection. Please try again after 10 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Auth / Login limiter (max 20 attempts per 15 minutes)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: {
    success: false,
    message: 'Too many login attempts from this connection. Please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// General API limiter
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120, // 120 requests per minute
  message: {
    success: false,
    message: 'API rate limit exceeded. Please throttle your requests.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
