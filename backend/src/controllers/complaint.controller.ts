import { Response, NextFunction } from 'express';
import prisma from '../config/prisma';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { IdGeneratorService } from '../services/idGenerator.service';
import { AiService } from '../services/ai.service';
import { socketEvents } from '../sockets/socketHandler';
import { createComplaintSchema } from '../validators';

export class ComplaintController {
  /**
   * Submit a Citizen Complaint / Incident Report
   */
  public static async createComplaint(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Authentication required.' });
        return;
      }

      const validated = createComplaintSchema.parse(req.body);
      const complaintId = await IdGeneratorService.generateComplaintId();

      // AI Classification & Priority analysis
      const aiAnalysis = AiService.classifyComplaint(validated.title, validated.description);

      // Map suggested department
      const targetDept = await prisma.department.findFirst({
        where: { name: aiAnalysis.targetDepartment },
      });

      const complaint = await prisma.complaint.create({
        data: {
          complaintId,
          userId,
          title: validated.title,
          description: validated.description,
          category: validated.category,
          priority: aiAnalysis.suggestedPriority,
          aiCategorySuggestion: aiAnalysis.suggestedCategory,
          aiPrioritySuggestion: aiAnalysis.suggestedPriority,
          departmentId: targetDept?.id || null,
          location: validated.location || null,
          photoUrl: validated.photoUrl || null,
          contactPhone: validated.contactPhone || req.user?.phone || null,
          status: 'SUBMITTED',
        },
        include: {
          department: true,
        },
      });

      await prisma.notification.create({
        data: {
          userId,
          title: `Complaint Lodged: ${complaintId}`,
          message: `Your grievance '${validated.title}' has been logged and assigned to ${targetDept?.displayName || 'Control Desk'}.`,
          type: 'INFO',
          link: `/dashboard/visitor`,
        },
      });

      socketEvents.emitMetricsUpdate();

      res.status(201).json({
        success: true,
        message: `Complaint ${complaintId} lodged successfully.`,
        data: complaint,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * List Complaints (Filtered by role, status, department)
   */
  public static async listComplaints(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = req.user;
      const { status, category, departmentId, search } = req.query;

      const filter: any = {};
      if (status) filter.status = String(status);
      if (category) filter.category = String(category);
      if (departmentId) filter.departmentId = String(departmentId);

      if (user?.role === 'VISITOR') {
        filter.userId = user.userId;
      } else if (user?.role === 'DEPARTMENT_ADMIN' && user.departmentId) {
        filter.departmentId = user.departmentId;
      }

      if (search) {
        filter.OR = [
          { complaintId: { contains: String(search) } },
          { title: { contains: String(search) } },
          { description: { contains: String(search) } },
        ];
      }

      const complaints = await prisma.complaint.findMany({
        where: filter,
        include: {
          user: { select: { fullName: true, phone: true } },
          department: true,
          assignedOfficer: { select: { fullName: true, phone: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      res.status(200).json({
        success: true,
        data: complaints,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update Complaint Status / Assign / Resolve
   */
  public static async updateComplaintStatus(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { status, resolutionNotes, assignedToUserId, departmentId, priority } = req.body;

      const complaint = await prisma.complaint.findUnique({
        where: { id },
      });

      if (!complaint) {
        res.status(404).json({ success: false, message: 'Complaint not found.' });
        return;
      }

      const updated = await prisma.complaint.update({
        where: { id },
        data: {
          ...(status && { status }),
          ...(resolutionNotes && { resolutionNotes }),
          ...(assignedToUserId && { assignedToUserId }),
          ...(departmentId && { departmentId }),
          ...(priority && { priority }),
        },
        include: {
          department: true,
          assignedOfficer: { select: { fullName: true, phone: true } },
        },
      });

      await prisma.notification.create({
        data: {
          userId: complaint.userId,
          title: `Complaint Status: ${complaint.complaintId}`,
          message: `Your complaint is now '${status}'. ${resolutionNotes || ''}`,
          type: status === 'RESOLVED' ? 'SUCCESS' : 'INFO',
        },
      });

      socketEvents.emitUserUpdate(complaint.userId, 'COMPLAINT_UPDATED', updated);
      socketEvents.emitMetricsUpdate();

      res.status(200).json({
        success: true,
        message: `Complaint updated to ${status}.`,
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }
}
