import { Response, NextFunction } from 'express';
import prisma from '../config/prisma';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { IdGeneratorService } from '../services/idGenerator.service';
import { createLostItemSchema, createFoundItemSchema, createItemClaimSchema } from '../validators';

export class LostFoundController {
  /**
   * Report Lost Item
   */
  public static async reportLost(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Authentication required.' });
        return;
      }

      const validated = createLostItemSchema.parse(req.body);
      const itemId = await IdGeneratorService.generateLostItemId();

      const item = await prisma.lostItem.create({
        data: {
          itemId,
          userId,
          itemName: validated.itemName,
          category: validated.category,
          description: validated.description,
          locationLost: validated.locationLost,
          dateLost: new Date(validated.dateLost),
          photoUrl: validated.photoUrl || null,
          contactPhone: validated.contactPhone || req.user?.phone || null,
          status: 'REPORTED',
        },
      });

      res.status(201).json({
        success: true,
        message: `Lost item report ${itemId} created.`,
        data: item,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Report Found Item
   */
  public static async reportFound(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Authentication required.' });
        return;
      }

      const validated = createFoundItemSchema.parse(req.body);
      const itemId = await IdGeneratorService.generateFoundItemId();

      const item = await prisma.foundItem.create({
        data: {
          itemId,
          userId,
          itemName: validated.itemName,
          category: validated.category,
          description: validated.description,
          locationFound: validated.locationFound,
          dateFound: new Date(validated.dateFound),
          custodyLocation: validated.custodyLocation,
          photoUrl: validated.photoUrl || null,
          status: 'REPORTED',
        },
      });

      res.status(201).json({
        success: true,
        message: `Found item report ${itemId} created. Item deposited in custody at ${validated.custodyLocation}.`,
        data: item,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * List Items (Lost and Found)
   */
  public static async listItems(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { type, category, status, search } = req.query;

      if (type === 'lost') {
        const filter: any = {};
        if (category) filter.category = String(category);
        if (status) filter.status = String(status);
        if (search) {
          filter.OR = [
            { itemName: { contains: String(search) } },
            { description: { contains: String(search) } },
            { locationLost: { contains: String(search) } },
          ];
        }

        const items = await prisma.lostItem.findMany({
          where: filter,
          include: { user: { select: { fullName: true } } },
          orderBy: { createdAt: 'desc' },
        });

        res.status(200).json({ success: true, data: items });
        return;
      }

      // Default found items
      const filter: any = {};
      if (category) filter.category = String(category);
      if (status) filter.status = String(status);
      if (search) {
        filter.OR = [
          { itemName: { contains: String(search) } },
          { description: { contains: String(search) } },
          { custodyLocation: { contains: String(search) } },
        ];
      }

      const items = await prisma.foundItem.findMany({
        where: filter,
        include: { claims: true },
        orderBy: { createdAt: 'desc' },
      });

      res.status(200).json({ success: true, data: items });
    } catch (error) {
      next(error);
    }
  }

  /**
   * File Claim for a Found Item
   */
  public static async submitClaim(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Authentication required.' });
        return;
      }

      const validated = createItemClaimSchema.parse(req.body);

      const foundItem = await prisma.foundItem.findUnique({
        where: { id: validated.foundItemId },
      });

      if (!foundItem) {
        res.status(404).json({ success: false, message: 'Found item not found.' });
        return;
      }

      const claim = await prisma.itemClaim.create({
        data: {
          foundItemId: validated.foundItemId,
          lostItemId: validated.lostItemId || null,
          claimantUserId: userId,
          proofDescription: validated.proofDescription,
          status: 'PENDING',
        },
      });

      res.status(201).json({
        success: true,
        message: 'Claim filed. Please present identification at the custody location for physical verification.',
        data: claim,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Verify / Approve Claim
   */
  public static async verifyClaim(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const reviewerId = req.user?.userId;
      const { claimId } = req.params;
      const { action, adminNotes } = req.body; // 'APPROVE' or 'REJECT'

      const claim = await prisma.itemClaim.findUnique({
        where: { id: claimId },
        include: { foundItem: true },
      });

      if (!claim) {
        res.status(404).json({ success: false, message: 'Claim not found.' });
        return;
      }

      if (action === 'APPROVE') {
        await prisma.$transaction([
          prisma.itemClaim.update({
            where: { id: claimId },
            data: {
              status: 'VERIFIED',
              verifiedByUserId: reviewerId,
              adminNotes: adminNotes || 'Ownership proof verified successfully.',
            },
          }),
          prisma.foundItem.update({
            where: { id: claim.foundItemId },
            data: { status: 'RETURNED' },
          }),
          ...(claim.lostItemId
            ? [
                prisma.lostItem.update({
                  where: { id: claim.lostItemId },
                  data: { status: 'RETURNED' },
                }),
              ]
            : []),
          prisma.notification.create({
            data: {
              userId: claim.claimantUserId,
              title: 'Item Claim Approved!',
              message: `Your claim for '${claim.foundItem.itemName}' has been verified. You can collect your item from ${claim.foundItem.custodyLocation}.`,
              type: 'SUCCESS',
            },
          }),
        ]);

        res.status(200).json({ success: true, message: 'Claim approved and item marked as returned.' });
      } else {
        await prisma.itemClaim.update({
          where: { id: claimId },
          data: {
            status: 'REJECTED',
            verifiedByUserId: reviewerId,
            adminNotes: adminNotes || 'Proof insufficient.',
          },
        });

        res.status(200).json({ success: true, message: 'Claim rejected.' });
      }
    } catch (error) {
      next(error);
    }
  }
}
