import { Response, NextFunction } from 'express';
import prisma from '../config/prisma';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { IdGeneratorService } from '../services/idGenerator.service';
import { socketEvents } from '../sockets/socketHandler';
import { SmsService } from '../services/sms.service';
import { createSosSchema } from '../validators';

export class EmergencyController {
  /**
   * Trigger SOS Emergency Request
   */
  public static async triggerSos(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Authentication required.' });
        return;
      }

      const validated = createSosSchema.parse(req.body);
      const caseId = await IdGeneratorService.generateSosCaseId();

      // Find emergency department
      const emergencyDept = await prisma.department.findFirst({
        where: { name: 'EMERGENCY' },
      });

      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          familyMemberProfiles: {
            include: { family: true },
          },
          familyHeadOf: true,
        },
      });

      const emergency = await prisma.emergencyRequest.create({
        data: {
          caseId,
          userId,
          category: validated.category,
          latitude: validated.latitude || null,
          longitude: validated.longitude || null,
          locationName: validated.locationName || 'Location permission not provided or approximate',
          details: validated.details || null,
          status: 'PENDING',
          assignedDepartmentId: emergencyDept?.id || null,
        },
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              phone: true,
            },
          },
        },
      });

      // Notify user with in-app notification
      await prisma.notification.create({
        data: {
          userId,
          title: `SOS Alert Logged (${caseId})`,
          message: `Your emergency request for '${validated.category}' has been logged. Emergency response coordinators and field security units have been alerted.`,
          type: 'SOS',
          link: `/dashboard/visitor`,
        },
      });

      // Notify Family Head if this is a family member
      const memberProfile = user?.familyMemberProfiles?.[0];
      if (memberProfile && memberProfile.family.headUserId !== userId) {
        await prisma.notification.create({
          data: {
            userId: memberProfile.family.headUserId,
            title: `URGENT: Family Member SOS Alert!`,
            message: `${user?.fullName} (${user?.phone}) has triggered an emergency SOS: ${validated.category}. Case: ${caseId}.`,
            type: 'SOS',
            link: `/dashboard/family-head`,
          },
        });

        // Push socket to family room
        socketEvents.emitFamilyAlert(memberProfile.familyId, {
          title: 'Family Member Emergency Alert',
          memberName: user?.fullName,
          category: validated.category,
          caseId,
        });

        // Dispatch SMS notification to family head emergency phone
        if (memberProfile.family.emergencyPhone) {
          SmsService.sendGeneralNotification(
            memberProfile.family.emergencyPhone,
            `[KumbhSetu ALERT] Family member ${user?.fullName} triggered emergency SOS (${validated.category}). Case ID: ${caseId}. KumbhSetu teams dispatched.`
          ).catch(() => {});
        }
      }

      // Realtime broadcast to control room, emergency admins, field officers
      socketEvents.emitSosAlert({
        id: emergency.id,
        caseId: emergency.caseId,
        category: emergency.category,
        userName: emergency.user.fullName,
        userPhone: emergency.user.phone,
        latitude: emergency.latitude,
        longitude: emergency.longitude,
        locationName: emergency.locationName,
        details: emergency.details,
        status: emergency.status,
        createdAt: emergency.createdAt,
      });

      // Update analytics
      socketEvents.emitMetricsUpdate();

      res.status(201).json({
        success: true,
        message: 'Emergency request registered. Field units and coordinators have been alerted.',
        data: {
          emergency,
          officialGuidance: 'If in immediate life-threatening danger, also dial National Helpline 112 (Police) or 108 (Ambulance).',
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * List Emergencies (Filtered by role: Visitor sees own, Admin/Officer sees all/assigned)
   */
  public static async listEmergencies(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = req.user;
      if (!user) {
        res.status(401).json({ success: false, message: 'Authentication required.' });
        return;
      }

      const { status, category } = req.query;

      const filter: any = {};
      if (status) filter.status = String(status);
      if (category) filter.category = String(category);

      // If regular visitor, restrict to own emergencies
      if (user.role === 'VISITOR') {
        filter.userId = user.userId;
      } else if (user.role === 'FAMILY_HEAD') {
        // Family head sees own + family members' emergencies
        const family = await prisma.family.findUnique({
          where: { headUserId: user.userId },
          include: { members: true },
        });

        const memberUserIds = (family?.members.map((m) => m.userId).filter(Boolean) as string[]) || [];
        filter.userId = { in: [user.userId, ...memberUserIds] };
      } else if (user.role === 'SECURITY_OFFICER' || user.role === 'VOLUNTEER') {
        // Can view all active or assigned emergencies
      }

      const emergencies = await prisma.emergencyRequest.findMany({
        where: filter,
        include: {
          user: {
            select: { id: true, fullName: true, phone: true },
          },
          assignedOfficer: {
            select: { id: true, fullName: true, phone: true, badgeNumber: true },
          },
          assignedDepartment: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      res.status(200).json({
        success: true,
        data: emergencies,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update SOS Status / Assign Officer / Resolve
   */
  public static async updateSosStatus(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { status, resolutionNotes, assignedToUserId } = req.body;

      const emergency = await prisma.emergencyRequest.findUnique({
        where: { id },
        include: { user: true },
      });

      if (!emergency) {
        res.status(404).json({ success: false, message: 'Emergency case not found.' });
        return;
      }

      const updated = await prisma.emergencyRequest.update({
        where: { id },
        data: {
          ...(status && { status }),
          ...(resolutionNotes && { resolutionNotes }),
          ...(assignedToUserId && { assignedToUserId }),
          ...(status === 'RESOLVED' && { resolvedAt: new Date() }),
        },
        include: {
          assignedOfficer: { select: { fullName: true, phone: true } },
        },
      });

      // Notify the requester
      await prisma.notification.create({
        data: {
          userId: emergency.userId,
          title: `SOS Update: ${emergency.caseId}`,
          message: `Your emergency request status is now: ${status}. ${resolutionNotes || ''}`,
          type: status === 'RESOLVED' ? 'SUCCESS' : 'INFO',
        },
      });

      socketEvents.emitUserUpdate(emergency.userId, 'SOS_STATUS_UPDATED', updated);
      socketEvents.emitMetricsUpdate();

      res.status(200).json({
        success: true,
        message: `Emergency status updated to ${status}.`,
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }
}
