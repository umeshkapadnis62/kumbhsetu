import { Request, Response, NextFunction } from 'express';
import prisma from '../config/prisma';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { socketEvents } from '../sockets/socketHandler';
import { createAnnouncementSchema } from '../validators';

export class AnnouncementController {
  /**
   * List announcements (public or authenticated)
   */
  public static async listAnnouncements(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { category, priority } = req.query;

      const filter: any = { isPublished: true };
      if (category) filter.category = String(category);
      if (priority) filter.priority = String(priority);

      const announcements = await prisma.announcement.findMany({
        where: filter,
        orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
        take: 30,
      });

      res.status(200).json({
        success: true,
        data: announcements,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create Announcement (Admin / Staff)
   */
  public static async createAnnouncement(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const authorId = req.user?.userId;
      const validated = createAnnouncementSchema.parse(req.body);

      const announcement = await prisma.announcement.create({
        data: {
          title: validated.title,
          content: validated.content,
          category: validated.category,
          priority: validated.priority,
          authorId: authorId || null,
          expiresAt: validated.expiresAt ? new Date(validated.expiresAt) : null,
          isPublished: true,
        },
      });

      // Realtime push
      socketEvents.emitAnnouncement(announcement);

      res.status(201).json({
        success: true,
        message: 'Announcement published successfully.',
        data: announcement,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete or archive announcement
   */
  public static async deleteAnnouncement(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      await prisma.announcement.delete({ where: { id } });
      res.status(200).json({ success: true, message: 'Announcement deleted.' });
    } catch (error) {
      next(error);
    }
  }
}
