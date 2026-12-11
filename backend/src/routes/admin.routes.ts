import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller';
import { authenticateJwt } from '../middleware/auth.middleware';
import { requireRoles } from '../middleware/role.middleware';

const router = Router();

router.use(authenticateJwt, requireRoles('SUPER_ADMIN'));

router.get('/users', AdminController.listUsers);
router.post('/staff', AdminController.createStaff);
router.put('/users/:id', AdminController.updateUser);
router.get('/audit-logs', AdminController.getAuditLogs);
router.get('/departments', AdminController.listDepartments);
router.get('/settings', AdminController.getSystemSettings);
router.post('/settings', AdminController.updateSystemSetting);

export default router;
