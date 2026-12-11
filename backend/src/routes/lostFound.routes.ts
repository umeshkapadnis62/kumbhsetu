import { Router } from 'express';
import { LostFoundController } from '../controllers/lostFound.controller';
import { authenticateJwt } from '../middleware/auth.middleware';
import { requireRoles } from '../middleware/role.middleware';

const router = Router();

router.post('/lost', authenticateJwt, LostFoundController.reportLost);
router.post('/found', authenticateJwt, LostFoundController.reportFound);
router.get('/', LostFoundController.listItems);
router.post('/claims', authenticateJwt, LostFoundController.submitClaim);
router.put('/claims/:claimId', authenticateJwt, requireRoles('SUPER_ADMIN', 'DEPARTMENT_ADMIN'), LostFoundController.verifyClaim);

export default router;
