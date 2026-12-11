import { Router } from 'express';
import { NotificationController } from '../controllers/notification.controller';
import { authenticateJwt } from '../middleware/auth.middleware';

const router = Router();

router.get('/', authenticateJwt, NotificationController.getMyNotifications);
router.put('/:id/read', authenticateJwt, NotificationController.markAsRead);
router.put('/read-all', authenticateJwt, NotificationController.markAllAsRead);

export default router;
