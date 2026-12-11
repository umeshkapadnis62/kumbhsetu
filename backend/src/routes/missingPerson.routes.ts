import { Router } from 'express';
import { MissingPersonController } from '../controllers/missingPerson.controller';
import { authenticateJwt } from '../middleware/auth.middleware';
import { requireRoles } from '../middleware/role.middleware';

const router = Router();

router.post('/missing', authenticateJwt, MissingPersonController.reportMissing);
router.post('/found', authenticateJwt, MissingPersonController.reportFound);
router.get('/missing', authenticateJwt, MissingPersonController.listMissing);
router.get('/found', authenticateJwt, MissingPersonController.listFound);
router.get('/:id/matches', authenticateJwt, MissingPersonController.getAiMatches);
router.put('/:id/status', authenticateJwt, requireRoles('SUPER_ADMIN', 'DEPARTMENT_ADMIN', 'SECURITY_OFFICER'), MissingPersonController.updateStatus);

export default router;
