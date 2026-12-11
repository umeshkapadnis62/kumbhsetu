import { Router } from 'express';
import { AnalyticsController } from '../controllers/analytics.controller';
import { authenticateJwt } from '../middleware/auth.middleware';
import { requireRoles } from '../middleware/role.middleware';

const router = Router();

router.get('/dashboard', authenticateJwt, requireRoles('SUPER_ADMIN', 'DEPARTMENT_ADMIN'), AnalyticsController.getDashboardStats);

export default router;
