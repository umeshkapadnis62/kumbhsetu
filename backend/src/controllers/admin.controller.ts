import { Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../config/prisma';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { SmsService } from '../services/sms.service';

export class AdminController {
  /**
   * List all users with pagination and search
   */
  public static async listUsers(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { role, departmentId, search } = req.query;

      const filter: any = {};
      if (role) filter.role = String(role);
      if (departmentId) filter.departmentId = String(departmentId);
      if (search) {
        filter.OR = [
          { fullName: { contains: String(search) } },
          { phone: { contains: String(search) } },
          { email: { contains: String(search) } },
          { badgeNumber: { contains: String(search) } },
        ];
      }

      const users = await prisma.user.findMany({
        where: filter,
        include: {
          department: true,
          familyHeadOf: { select: { superId: true, familyName: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      res.status(200).json({ success: true, data: users });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create staff member (Dept Admin, Security Officer, Volunteer)
   */
  public static async createStaff(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { fullName, phone, email, password, role, departmentId, badgeNumber } = req.body;
      const normalizedPhone = SmsService.normalizePhoneNumber(phone);

      const existing = await prisma.user.findUnique({ where: { phone: normalizedPhone } });
      if (existing) {
        res.status(409).json({ success: false, message: 'User already exists with this phone number.' });
        return;
      }

      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password || 'KumbhSetu@2026', salt);

      const staff = await prisma.user.create({
        data: {
          fullName,
          phone: normalizedPhone,
          email: email || null,
          passwordHash,
          role,
          departmentId: departmentId || null,
          badgeNumber: badgeNumber || null,
          isPhoneVerified: true,
        },
        include: { department: true },
      });

      await prisma.auditLog.create({
        data: {
          userId: req.user?.userId,
          action: 'CREATE_STAFF',
          entity: 'USER',
          entityId: staff.id,
          details: `Created staff member ${staff.fullName} with role ${staff.role}`,
          ipAddress: req.ip,
        },
      });

      res.status(201).json({
        success: true,
        message: `Staff member ${staff.fullName} created successfully.`,
        data: staff,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update User Status / Role / Department
   */
  public static async updateUser(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { isActive, role, departmentId, badgeNumber } = req.body;

      const updated = await prisma.user.update({
        where: { id },
        data: {
          ...(typeof isActive === 'boolean' && { isActive }),
          ...(role && { role }),
          ...(departmentId !== undefined && { departmentId: departmentId || null }),
          ...(badgeNumber !== undefined && { badgeNumber }),
        },
        include: { department: true },
      });

      await prisma.auditLog.create({
        data: {
          userId: req.user?.userId,
          action: 'UPDATE_USER',
          entity: 'USER',
          entityId: id,
          details: `Admin updated user ${updated.fullName}`,
          ipAddress: req.ip,
        },
      });

      res.status(200).json({ success: true, message: 'User updated successfully.', data: updated });
    } catch (error) {
      next(error);
    }
  }

  /**
   * View Audit Logs
   */
  public static async getAuditLogs(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const logs = await prisma.auditLog.findMany({
        include: { user: { select: { fullName: true, phone: true, role: true } } },
        orderBy: { createdAt: 'desc' },
        take: 100,
      });

      res.status(200).json({ success: true, data: logs });
    } catch (error) {
      next(error);
    }
  }

  /**
   * List Departments
   */
  public static async listDepartments(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const departments = await prisma.department.findMany({
        include: {
          _count: {
            select: { users: true, complaints: true, emergencies: true },
          },
        },
      });

      res.status(200).json({ success: true, data: departments });
    } catch (error) {
      next(error);
    }
  }

  /**
   * System Settings
   */
  public static async getSystemSettings(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const settings = await prisma.systemSetting.findMany();
      res.status(200).json({ success: true, data: settings });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update System Setting
   */
  public static async updateSystemSetting(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { key, value, description } = req.body;

      const setting = await prisma.systemSetting.upsert({
        where: { key },
        update: { value, ...(description && { description }) },
        create: { key, value, description },
      });

      res.status(200).json({ success: true, message: 'Setting updated.', data: setting });
    } catch (error) {
      next(error);
    }
  }
}
