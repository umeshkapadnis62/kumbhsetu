import { Router } from 'express';
import authRoutes from './auth.routes';
import familyRoutes from './family.routes';
import emergencyRoutes from './emergency.routes';
import missingPersonRoutes from './missingPerson.routes';
import complaintRoutes from './complaint.routes';
import lostFoundRoutes from './lostFound.routes';
import locationRoutes from './location.routes';
import announcementRoutes from './announcement.routes';
import notificationRoutes from './notification.routes';
import analyticsRoutes from './analytics.routes';
import adminRoutes from './admin.routes';
import aiRoutes from './ai.routes';
import qrRoutes from './qr.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/families', familyRoutes);
router.use('/emergencies', emergencyRoutes);
router.use('/missing-persons', missingPersonRoutes);
router.use('/complaints', complaintRoutes);
router.use('/lost-found', lostFoundRoutes);
router.use('/locations', locationRoutes);
router.use('/announcements', announcementRoutes);
router.use('/notifications', notificationRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/admin', adminRoutes);
router.use('/ai', aiRoutes);
router.use('/qr', qrRoutes);

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    platform: 'KumbhSetu API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

export default router;
