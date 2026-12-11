import { Router } from 'express';
import { EmergencyController } from '../controllers/emergency.controller';
import { authenticateJwt } from '../middleware/auth.middleware';
import { requireRoles } from '../middleware/role.middleware';

const router = Router();

router.post('/sos', authenticateJwt, EmergencyController.triggerSos);
router.get('/', authenticateJwt, EmergencyController.listEmergencies);
router.put('/:id/status', authenticateJwt, requireRoles('SUPER_ADMIN', 'DEPARTMENT_ADMIN', 'SECURITY_OFFICER'), EmergencyController.updateSosStatus);

export default router;
