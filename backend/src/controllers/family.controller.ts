import { Response, NextFunction } from 'express';
import prisma from '../config/prisma';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { IdGeneratorService } from '../services/idGenerator.service';
import { QrService } from '../services/qr.service';
import { socketEvents } from '../sockets/socketHandler';
import {
  registerFamilySchema,
  addFamilyMemberSchema,
  joinFamilyRequestSchema,
} from '../validators';

export class FamilyController {
  /**
   * Register a new Family & generate Family Super ID + Visitor IDs
   */
  public static async registerFamily(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Authentication required.' });
        return;
      }

      // Check if user is already a family head
      const existingHead = await prisma.family.findUnique({
        where: { headUserId: userId },
      });

      if (existingHead) {
        res.status(409).json({
          success: false,
          message: `You have already registered family '${existingHead.familyName}' (ID: ${existingHead.superId}).`,
          data: { familySuperId: existingHead.superId },
        });
        return;
      }

      const validated = registerFamilySchema.parse(req.body);

      // Generate unique IDs and QR tokens
      const familySuperId = await IdGeneratorService.generateFamilySuperId();
      const familyQrToken = QrService.generateSecureToken();

      // Execute in a database transaction
      const createdFamily = await prisma.$transaction(async (tx) => {
        // Create Family
        const family = await tx.family.create({
          data: {
            superId: familySuperId,
            familyName: validated.familyName,
            headUserId: userId,
            primaryPhone: validated.primaryPhone,
            emergencyPhone: validated.emergencyPhone,
            address: validated.address || null,
            city: validated.city,
            state: validated.state,
            pincode: validated.pincode || null,
            qrToken: familyQrToken,
            totalMembers: validated.initialMembers.length,
          },
        });

        // Register QR Verification Token for Family
        await tx.qRVerificationToken.create({
          data: {
            token: familyQrToken,
            entityType: 'FAMILY',
            entityId: family.id,
          },
        });

        // Update User Role to FAMILY_HEAD
        await tx.user.update({
          where: { id: userId },
          data: { role: 'FAMILY_HEAD' },
        });

        // Create individual members
        for (let i = 0; i < validated.initialMembers.length; i++) {
          const m = validated.initialMembers[i];
          const visitorId = `KS-VIS-${familySuperId.replace('KS-FAM-', '')}-${(i + 1).toString().padStart(2, '0')}`;
          const memberQrToken = QrService.generateSecureToken();

          const createdMember = await tx.familyMember.create({
            data: {
              familyId: family.id,
              visitorId,
              fullName: m.fullName,
              age: m.age,
              gender: m.gender,
              relation: m.relation,
              phone: m.phone || (m.relation === 'HEAD' ? validated.primaryPhone : null),
              emergencyContact: validated.emergencyPhone,
              photoUrl: m.photoUrl || null,
              qrToken: memberQrToken,
              assistanceNeeds: m.assistanceNeeds || null,
              userId: m.relation === 'HEAD' ? userId : null,
            },
          });

          await tx.qRVerificationToken.create({
            data: {
              token: memberQrToken,
              entityType: 'VISITOR',
              entityId: createdMember.id,
            },
          });
        }

        // Notification for user
        await tx.notification.create({
          data: {
            userId,
            title: 'Family Super ID Registered!',
            message: `Your family '${validated.familyName}' is registered with Super ID: ${familySuperId}. You can now view and download digital ID cards.`,
            type: 'SUCCESS',
            link: '/dashboard/family-head',
          },
        });

        return family;
      });

      // Fetch complete family details with QR
      const fullFamily = await prisma.family.findUnique({
        where: { id: createdFamily.id },
        include: { members: true },
      });

      const qrDataUrl = await QrService.generateQrDataUrl(familyQrToken);

      // Realtime notification to admin metrics
      socketEvents.emitMetricsUpdate();

      res.status(201).json({
        success: true,
        message: `Family registered successfully with Super ID ${familySuperId}`,
        data: {
          family: fullFamily,
          qrDataUrl,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get current user's family
   */
  public static async getMyFamily(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Authentication required.' });
        return;
      }

      // Check if user is head
      let family = await prisma.family.findUnique({
        where: { headUserId: userId },
        include: {
          members: {
            orderBy: { visitorId: 'asc' },
          },
          joinRequests: {
            include: { user: true },
            orderBy: { createdAt: 'desc' },
          },
        },
      });

      // If not head, check if user is a member
      if (!family) {
        const memberRecord = await prisma.familyMember.findFirst({
          where: { userId },
          include: {
            family: {
              include: {
                members: { orderBy: { visitorId: 'asc' } },
                joinRequests: true,
              },
            },
          },
        });
        if (memberRecord) {
          family = memberRecord.family as any;
        }
      }

      if (!family) {
        res.status(404).json({
          success: false,
          message: 'No family found associated with your account. You can register your family or join an existing one.',
        });
        return;
      }

      const qrDataUrl = await QrService.generateQrDataUrl(family.qrToken);

      res.status(200).json({
        success: true,
        data: {
          ...family,
          qrDataUrl,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Add a Member to the Family
   */
  public static async addMember(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      const family = await prisma.family.findUnique({
        where: { headUserId: userId },
        include: { members: true },
      });

      if (!family) {
        res.status(403).json({ success: false, message: 'Only authorized Family Head can add members.' });
        return;
      }

      const validated = addFamilyMemberSchema.parse(req.body);
      const visitorId = await IdGeneratorService.generateVisitorId(family.superId);
      const memberQrToken = QrService.generateSecureToken();

      const member = await prisma.$transaction(async (tx) => {
        const newMember = await tx.familyMember.create({
          data: {
            familyId: family.id,
            visitorId,
            fullName: validated.fullName,
            age: validated.age,
            gender: validated.gender,
            relation: validated.relation,
            phone: validated.phone || null,
            photoUrl: validated.photoUrl || null,
            emergencyContact: validated.emergencyContact || family.emergencyPhone,
            qrToken: memberQrToken,
            assistanceNeeds: validated.assistanceNeeds || null,
          },
        });

        await tx.qRVerificationToken.create({
          data: {
            token: memberQrToken,
            entityType: 'VISITOR',
            entityId: newMember.id,
          },
        });

        await tx.family.update({
          where: { id: family.id },
          data: { totalMembers: { increment: 1 } },
        });

        return newMember;
      });

      const qrDataUrl = await QrService.generateQrDataUrl(memberQrToken);

      res.status(201).json({
        success: true,
        message: `Member ${member.fullName} added successfully with Visitor ID ${member.visitorId}`,
        data: {
          member,
          qrDataUrl,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Remove or Deactivate Member
   */
  public static async removeMember(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      const { memberId } = req.params;

      const family = await prisma.family.findUnique({
        where: { headUserId: userId },
      });

      if (!family) {
        res.status(403).json({ success: false, message: 'Only Family Head can manage members.' });
        return;
      }

      const member = await prisma.familyMember.findFirst({
        where: { id: memberId, familyId: family.id },
      });

      if (!member) {
        res.status(404).json({ success: false, message: 'Member not found in your family.' });
        return;
      }

      if (member.relation === 'HEAD') {
        res.status(400).json({
          success: false,
          message: 'Cannot remove Family Head. Transfer head responsibility first.',
        });
        return;
      }

      await prisma.$transaction([
        prisma.familyMember.delete({ where: { id: memberId } }),
        prisma.family.update({
          where: { id: family.id },
          data: { totalMembers: { decrement: 1 } },
        }),
      ]);

      res.status(200).json({
        success: true,
        message: `Member ${member.fullName} removed successfully from family.`,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Submit Join Request by an Independent Adult Member
   */
  public static async requestToJoin(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Authentication required.' });
        return;
      }

      const validated = joinFamilyRequestSchema.parse(req.body);

      const targetFamily = await prisma.family.findUnique({
        where: { superId: validated.familySuperId },
      });

      if (!targetFamily) {
        res.status(404).json({
          success: false,
          message: `Family with Super ID '${validated.familySuperId}' not found. Please verify the code.`,
        });
        return;
      }

      // Check if already requested or member
      const existingRequest = await prisma.familyJoinRequest.findFirst({
        where: {
          familyId: targetFamily.id,
          userId,
          status: 'PENDING',
        },
      });

      if (existingRequest) {
        res.status(409).json({
          success: false,
          message: 'You already have a pending join request for this family.',
        });
        return;
      }

      const userPhone = req.user?.phone || '';

      const joinRequest = await prisma.familyJoinRequest.create({
        data: {
          familyId: targetFamily.id,
          userId,
          applicantName: validated.applicantName,
          applicantPhone: userPhone,
          age: validated.age,
          gender: validated.gender,
          relation: validated.relation,
          notes: validated.notes || null,
        },
      });

      // Notify Family Head
      await prisma.notification.create({
        data: {
          userId: targetFamily.headUserId,
          title: 'New Family Join Request',
          message: `${validated.applicantName} (${userPhone}) requested to join your Family Super ID as ${validated.relation}.`,
          type: 'INFO',
          link: '/dashboard/family-head',
        },
      });

      // Socket alert to Family Head private room
      socketEvents.emitUserUpdate(targetFamily.headUserId, 'NEW_JOIN_REQUEST', joinRequest);

      res.status(201).json({
        success: true,
        message: `Join request submitted to Family Head of ${targetFamily.familyName}. You will be notified once approved.`,
        data: joinRequest,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Review Join Request (Approve or Reject)
   */
  public static async reviewJoinRequest(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      const { requestId } = req.params;
      const { action } = req.body; // 'APPROVE' or 'REJECT'

      const joinRequest = await prisma.familyJoinRequest.findUnique({
        where: { id: requestId },
        include: { family: true, user: true },
      });

      if (!joinRequest) {
        res.status(404).json({ success: false, message: 'Join request not found.' });
        return;
      }

      // Verify user is head of this family
      if (joinRequest.family.headUserId !== userId && req.user?.role !== 'SUPER_ADMIN') {
        res.status(403).json({ success: false, message: 'Only the Family Head can review join requests.' });
        return;
      }

      if (action === 'APPROVE') {
        const visitorId = await IdGeneratorService.generateVisitorId(joinRequest.family.superId);
        const memberQrToken = QrService.generateSecureToken();

        await prisma.$transaction(async (tx) => {
          // Create member profile
          const member = await tx.familyMember.create({
            data: {
              familyId: joinRequest.familyId,
              visitorId,
              fullName: joinRequest.applicantName,
              age: joinRequest.age,
              gender: joinRequest.gender,
              relation: joinRequest.relation,
              phone: joinRequest.applicantPhone,
              emergencyContact: joinRequest.family.emergencyPhone,
              qrToken: memberQrToken,
              userId: joinRequest.userId,
            },
          });

          await tx.qRVerificationToken.create({
            data: {
              token: memberQrToken,
              entityType: 'VISITOR',
              entityId: member.id,
            },
          });

          await tx.familyJoinRequest.update({
            where: { id: requestId },
            data: { status: 'APPROVED', reviewedAt: new Date() },
          });

          await tx.family.update({
            where: { id: joinRequest.familyId },
            data: { totalMembers: { increment: 1 } },
          });

          // Notify member
          await tx.notification.create({
            data: {
              userId: joinRequest.userId,
              title: 'Family Join Request Approved!',
              message: `You are now linked to Family Super ID: ${joinRequest.family.superId}. Your Visitor ID is: ${visitorId}`,
              type: 'SUCCESS',
              link: '/dashboard/visitor',
            },
          });
        });

        socketEvents.emitUserUpdate(joinRequest.userId, 'JOIN_REQUEST_APPROVED', {
          familySuperId: joinRequest.family.superId,
          visitorId,
        });

        res.status(200).json({
          success: true,
          message: `Approved ${joinRequest.applicantName} into family. Visitor ID ${visitorId} issued.`,
        });
      } else {
        await prisma.familyJoinRequest.update({
          where: { id: requestId },
          data: { status: 'REJECTED', reviewedAt: new Date() },
        });

        await prisma.notification.create({
          data: {
            userId: joinRequest.userId,
            title: 'Family Join Request Declined',
            message: `Your request to join Family Super ID ${joinRequest.family.superId} was declined by the Family Head.`,
            type: 'WARNING',
          },
        });

        res.status(200).json({
          success: true,
          message: 'Join request declined.',
        });
      }
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get Printable / Downloadable Card Data
   */
  public static async getCardData(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { entityType, entityId } = req.params;

      if (entityType === 'family') {
        const family = await prisma.family.findUnique({
          where: { id: entityId },
          include: {
            headUser: { select: { fullName: true, phone: true } },
            members: true,
          },
        });

        if (!family) {
          res.status(404).json({ success: false, message: 'Family not found.' });
          return;
        }

        const qrDataUrl = await QrService.generateQrDataUrl(family.qrToken);

        res.status(200).json({
          success: true,
          data: {
            cardType: 'FAMILY',
            superId: family.superId,
            familyName: family.familyName,
            headName: family.headUser.fullName,
            primaryPhone: family.primaryPhone,
            emergencyPhone: family.emergencyPhone,
            city: family.city,
            state: family.state,
            totalMembers: family.totalMembers,
            status: family.status,
            qrToken: family.qrToken,
            qrDataUrl,
            eventName: 'Nashik-Trimbakeshwar Kumbh Mela',
            disclaimer: 'Official Digital Event Identifier. Not a government identification document.',
          },
        });
      } else {
        const member = await prisma.familyMember.findUnique({
          where: { id: entityId },
          include: {
            family: true,
          },
        });

        if (!member) {
          res.status(404).json({ success: false, message: 'Member not found.' });
          return;
        }

        const qrDataUrl = await QrService.generateQrDataUrl(member.qrToken);

        res.status(200).json({
          success: true,
          data: {
            cardType: 'VISITOR',
            visitorId: member.visitorId,
            familySuperId: member.family.superId,
            fullName: member.fullName,
            age: member.age,
            gender: member.gender,
            relation: member.relation,
            photoUrl: member.photoUrl || null,
            emergencyContact: member.emergencyContact,
            assistanceNeeds: member.assistanceNeeds,
            status: member.status,
            qrToken: member.qrToken,
            qrDataUrl,
            eventName: 'Nashik-Trimbakeshwar Kumbh Mela',
            disclaimer: 'Official Digital Event Identifier. Not a government identification document.',
          },
        });
      }
    } catch (error) {
      next(error);
    }
  }
}
