import { Router } from 'express';
import { LocationController } from '../controllers/location.controller';
import { authenticateJwt } from '../middleware/auth.middleware';
import { requireRoles } from '../middleware/role.middleware';

const router = Router();

router.get('/', LocationController.listFacilities);
router.get('/ghats/congestion', LocationController.getGhatCrowdCongestion);
router.post('/', authenticateJwt, requireRoles('SUPER_ADMIN', 'DEPARTMENT_ADMIN'), LocationController.createFacility);

export default router;
