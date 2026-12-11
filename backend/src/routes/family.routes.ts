import { Router } from 'express';
import { FamilyController } from '../controllers/family.controller';
import { authenticateJwt } from '../middleware/auth.middleware';

const router = Router();

router.post('/register', authenticateJwt, FamilyController.registerFamily);
router.get('/my-family', authenticateJwt, FamilyController.getMyFamily);
router.post('/members', authenticateJwt, FamilyController.addMember);
router.delete('/members/:memberId', authenticateJwt, FamilyController.removeMember);
router.post('/join-request', authenticateJwt, FamilyController.requestToJoin);
router.put('/join-request/:requestId', authenticateJwt, FamilyController.reviewJoinRequest);
router.get('/cards/:entityType/:entityId', authenticateJwt, FamilyController.getCardData);

export default router;
