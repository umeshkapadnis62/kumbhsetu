import { Router } from 'express';
import { AnnouncementController } from '../controllers/announcement.controller';
import { authenticateJwt } from '../middleware/auth.middleware';
import { requireRoles } from '../middleware/role.middleware';

const router = Router();

router.get('/', AnnouncementController.listAnnouncements);
router.post('/', authenticateJwt, requireRoles('SUPER_ADMIN', 'DEPARTMENT_ADMIN'), AnnouncementController.createAnnouncement);
router.delete('/:id', authenticateJwt, requireRoles('SUPER_ADMIN'), AnnouncementController.deleteAnnouncement);

export default router;
