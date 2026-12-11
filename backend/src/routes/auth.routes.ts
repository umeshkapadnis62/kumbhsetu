import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticateJwt } from '../middleware/auth.middleware';
import { otpRequestLimiter, authLimiter } from '../middleware/rateLimiter';

const router = Router();

router.post('/otp/request', otpRequestLimiter, AuthController.requestOtp);
router.post('/otp/verify', authLimiter, AuthController.verifyOtp);
router.post('/firebase-login', authLimiter, AuthController.firebaseLogin);
router.post('/register', authLimiter, AuthController.registerWithPassword);
router.post('/login', authLimiter, AuthController.loginWithPassword);
router.post('/password/reset', authLimiter, AuthController.resetPassword);
router.post('/refresh-token', AuthController.refreshToken);
router.get('/sms-status', AuthController.getSmsStatus);
router.get('/me', authenticateJwt, AuthController.getMe);

export default router;
