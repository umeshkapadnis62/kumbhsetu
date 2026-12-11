import { Router } from 'express';
import { QrController } from '../controllers/qr.controller';

const router = Router();

router.get('/verify/:token', QrController.verifyToken);
router.post('/assistance/:token', QrController.requestAssistance);

export default router;
