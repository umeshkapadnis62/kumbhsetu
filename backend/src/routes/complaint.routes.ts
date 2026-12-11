import { Router } from 'express';
import { ComplaintController } from '../controllers/complaint.controller';
import { authenticateJwt } from '../middleware/auth.middleware';
import { requireRoles } from '../middleware/role.middleware';

const router = Router();

router.post('/', authenticateJwt, ComplaintController.createComplaint);
router.get('/', authenticateJwt, ComplaintController.listComplaints);
router.put('/:id/status', authenticateJwt, requireRoles('SUPER_ADMIN', 'DEPARTMENT_ADMIN', 'SECURITY_OFFICER'), ComplaintController.updateComplaintStatus);

export default router;
