import { Router } from 'express';
import { AiController } from '../controllers/ai.controller';

const router = Router();

router.post('/chat', AiController.chat);
router.post('/classify-complaint', AiController.classifyComplaint);

export default router;
