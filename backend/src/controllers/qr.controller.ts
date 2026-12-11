import { Request, Response, NextFunction } from 'express';
import { QrService } from '../services/qr.service';
import prisma from '../config/prisma';

export class QrController {
  /**
   * Publicly / Securely verify a QR verification token
   */
  public static async verifyToken(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { token } = req.params;
      const result = await QrService.verifyToken(token);

      if (!result.isValid) {
        res.status(404).json({
          success: false,
          message: result.message,
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Dispatch Assistance Signal when a pilgrim is found or needs reunification
   */
  public static async requestAssistance(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { token } = req.params;
      const { finderName, finderPhone, locationFound, notes } = req.body;

      const verifyRes = await QrService.verifyToken(token);
      if (!verifyRes.isValid) {
        res.status(404).json({ success: false, message: 'Invalid QR token or badge.' });
        return;
      }

      if (verifyRes.entityType === 'VISITOR') {
        const member = await prisma.familyMember.findFirst({
          where: {
            OR: [
              { visitorId: verifyRes.data.visitorId },
              { qrToken: token },
            ],
          },
          include: {
            family: {
              include: { headUser: true },
            },
          },
        });

        if (member && member.family?.headUser) {
          await prisma.notification.create({
            data: {
              userId: member.family.headUser.id,
              title: `🔔 SAFE SIGNAL: ${member.fullName} was scanned!`,
              message: `A volunteer/citizen scanned ${member.fullName}'s badge. Sector: ${locationFound || 'Ghat Patrol Sector'}. Finder: ${finderName || 'Good Samaritan'} (${finderPhone || 'Direct'}). Notes: ${notes || 'Person is safe.'}`,
              type: 'ALERT',
              link: '/dashboard/family-head',
            },
          });
        }
      }

      res.status(200).json({
        success: true,
        message: 'Reunification assistance signal dispatched to Family Head and Patrol Desk.',
      });
    } catch (error) {
      next(error);
    }
  }
}
