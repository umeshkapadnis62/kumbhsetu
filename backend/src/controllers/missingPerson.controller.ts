import { Response, NextFunction } from 'express';
import prisma from '../config/prisma';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { IdGeneratorService } from '../services/idGenerator.service';
import { AiService } from '../services/ai.service';
import { socketEvents } from '../sockets/socketHandler';
import { createMissingReportSchema, createFoundReportSchema } from '../validators';

export class MissingPersonController {
  /**
   * Report a Missing Person
   */
  public static async reportMissing(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Authentication required.' });
        return;
      }

      const validated = createMissingReportSchema.parse(req.body);
      const caseId = await IdGeneratorService.generateMissingCaseId();

      const missingReport = await prisma.missingPersonReport.create({
        data: {
          caseId,
          reporterUserId: userId,
          personName: validated.personName,
          age: validated.age,
          gender: validated.gender,
          clothingDescription: validated.clothingDescription,
          physicalDescription: validated.physicalDescription,
          lastSeenLocation: validated.lastSeenLocation,
          lastSeenTime: new Date(validated.lastSeenTime),
          photoUrl: validated.photoUrl || null,
          familySuperId: validated.familySuperId || null,
          visitorId: validated.visitorId || null,
          contactPhone: validated.contactPhone,
          status: 'SUBMITTED',
        },
      });

      // Find any automatic AI matches with already found persons
      const allFound = await prisma.foundPersonReport.findMany({
        where: { status: 'REPORTED' },
      });

      let bestMatch: any = null;
      let highestScore = 0;

      for (const found of allFound) {
        const matchResult = AiService.calculateMissingPersonMatch(
          {
            personName: missingReport.personName,
            age: missingReport.age,
            gender: missingReport.gender,
            clothingDescription: missingReport.clothingDescription,
            physicalDescription: missingReport.physicalDescription,
            lastSeenLocation: missingReport.lastSeenLocation,
          },
          {
            approximateAge: found.approximateAge,
            gender: found.gender,
            clothingDescription: found.clothingDescription,
            physicalDescription: found.physicalDescription,
            currentLocation: found.currentLocation,
          }
        );

        if (matchResult.score > highestScore) {
          highestScore = matchResult.score;
          bestMatch = { found, matchResult };
        }
      }

      if (highestScore >= 50 && bestMatch) {
        await prisma.missingPersonReport.update({
          where: { id: missingReport.id },
          data: {
            aiMatchScore: highestScore,
            aiMatchedFoundId: bestMatch.found.id,
            status: 'POTENTIAL_MATCH',
          },
        });
      }

      // Notify user
      await prisma.notification.create({
        data: {
          userId,
          title: `Missing Person Case Filed (${caseId})`,
          message: `Case ${caseId} registered for ${validated.personName}. Security personnel across Nashik-Trimbakeshwar sectors have received the alert.`,
          type: 'INFO',
          link: `/dashboard/visitor`,
        },
      });

      socketEvents.emitMetricsUpdate();

      res.status(201).json({
        success: true,
        message: `Missing person case ${caseId} filed successfully. Ground search has been activated.`,
        data: {
          caseId,
          report: missingReport,
          aiMatchFound: highestScore >= 50,
          matchConfidence: highestScore,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Report a Found Person (e.g. child brought to help desk, disoriented senior citizen)
   */
  public static async reportFound(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Authentication required.' });
        return;
      }

      const validated = createFoundReportSchema.parse(req.body);
      const caseId = await IdGeneratorService.generateFoundCaseId();

      const foundReport = await prisma.foundPersonReport.create({
        data: {
          caseId,
          reporterUserId: userId,
          approximateAge: validated.approximateAge,
          gender: validated.gender,
          clothingDescription: validated.clothingDescription,
          physicalDescription: validated.physicalDescription,
          currentLocation: validated.currentLocation,
          photoUrl: validated.photoUrl || null,
          contactPhone: validated.contactPhone || null,
          notes: validated.notes || null,
          status: 'REPORTED',
        },
      });

      // Check against open missing cases
      const openMissing = await prisma.missingPersonReport.findMany({
        where: { status: { in: ['SUBMITTED', 'UNDER_REVIEW', 'ASSIGNED', 'SEARCHING'] } },
      });

      for (const missing of openMissing) {
        const matchResult = AiService.calculateMissingPersonMatch(
          {
            personName: missing.personName,
            age: missing.age,
            gender: missing.gender,
            clothingDescription: missing.clothingDescription,
            physicalDescription: missing.physicalDescription,
            lastSeenLocation: missing.lastSeenLocation,
          },
          {
            approximateAge: foundReport.approximateAge,
            gender: foundReport.gender,
            clothingDescription: foundReport.clothingDescription,
            physicalDescription: foundReport.physicalDescription,
            currentLocation: foundReport.currentLocation,
          }
        );

        if (matchResult.score >= 50) {
          await prisma.missingPersonReport.update({
            where: { id: missing.id },
            data: {
              aiMatchScore: matchResult.score,
              aiMatchedFoundId: foundReport.id,
              status: 'POTENTIAL_MATCH',
            },
          });

          // Alert missing reporter
          await prisma.notification.create({
            data: {
              userId: missing.reporterUserId,
              title: `Potential Match Alert! (${missing.caseId})`,
              message: `A found person at ${foundReport.currentLocation} has a ${matchResult.score}% description match with ${missing.personName}. Ground staff will contact you for verification.`,
              type: 'ALERT',
              link: `/dashboard/visitor`,
            },
          });
        }
      }

      socketEvents.emitMetricsUpdate();

      res.status(201).json({
        success: true,
        message: `Found person report ${caseId} registered successfully.`,
        data: foundReport,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * List Missing Person Reports (Filter by status, search, role)
   */
  public static async listMissing(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { status, search, mineOnly } = req.query;
      const user = req.user;

      const filter: any = {};
      if (status) filter.status = String(status);
      if (mineOnly === 'true' && user) {
        filter.reporterUserId = user.userId;
      }
      if (search) {
        filter.OR = [
          { personName: { contains: String(search) } },
          { caseId: { contains: String(search) } },
          { lastSeenLocation: { contains: String(search) } },
          { familySuperId: { contains: String(search) } },
        ];
      }

      const reports = await prisma.missingPersonReport.findMany({
        where: filter,
        include: {
          reporter: { select: { fullName: true, phone: true } },
          assignedOfficer: { select: { fullName: true, phone: true, badgeNumber: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      res.status(200).json({
        success: true,
        data: reports,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * List Found Persons
   */
  public static async listFound(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { status, search } = req.query;
      const filter: any = {};
      if (status) filter.status = String(status);
      if (search) {
        filter.OR = [
          { caseId: { contains: String(search) } },
          { currentLocation: { contains: String(search) } },
          { clothingDescription: { contains: String(search) } },
        ];
      }

      const foundReports = await prisma.foundPersonReport.findMany({
        where: filter,
        include: {
          reporter: { select: { fullName: true, phone: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      res.status(200).json({
        success: true,
        data: foundReports,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update Status / Assign / Reunited / Close
   */
  public static async updateStatus(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { status, resolutionNotes, assignedToUserId } = req.body;

      const report = await prisma.missingPersonReport.findUnique({
        where: { id },
        include: { reporter: true },
      });

      if (!report) {
        res.status(404).json({ success: false, message: 'Missing person case not found.' });
        return;
      }

      const updated = await prisma.missingPersonReport.update({
        where: { id },
        data: {
          ...(status && { status }),
          ...(resolutionNotes && { resolutionNotes }),
          ...(assignedToUserId && { assignedToUserId }),
          ...(status === 'REUNITED' || status === 'CLOSED' ? { closedAt: new Date() } : {}),
        },
        include: {
          assignedOfficer: { select: { fullName: true, phone: true } },
        },
      });

      // Notify the family/reporter
      await prisma.notification.create({
        data: {
          userId: report.reporterUserId,
          title: `Missing Person Case Update (${report.caseId})`,
          message: `Case status for ${report.personName} changed to: ${status}. ${resolutionNotes || ''}`,
          type: status === 'REUNITED' ? 'SUCCESS' : 'INFO',
          link: `/dashboard/family-head`,
        },
      });

      socketEvents.emitUserUpdate(report.reporterUserId, 'MISSING_CASE_UPDATED', updated);
      socketEvents.emitMetricsUpdate();

      res.status(200).json({
        success: true,
        message: `Case ${report.caseId} updated to ${status}.`,
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Run AI Match Analysis between a Missing Case and Found Persons
   */
  public static async getAiMatches(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const missing = await prisma.missingPersonReport.findUnique({ where: { id } });
      if (!missing) {
        res.status(404).json({ success: false, message: 'Report not found.' });
        return;
      }

      const foundList = await prisma.foundPersonReport.findMany({
        where: { status: { in: ['REPORTED', 'IDENTIFIED'] } },
      });

      const matches = foundList
        .map((found) => {
          const matchResult = AiService.calculateMissingPersonMatch(
            {
              personName: missing.personName,
              age: missing.age,
              gender: missing.gender,
              clothingDescription: missing.clothingDescription,
              physicalDescription: missing.physicalDescription,
              lastSeenLocation: missing.lastSeenLocation,
            },
            {
              approximateAge: found.approximateAge,
              gender: found.gender,
              clothingDescription: found.clothingDescription,
              physicalDescription: found.physicalDescription,
              currentLocation: found.currentLocation,
            }
          );
          return {
            foundReport: found,
            score: matchResult.score,
            matchReasons: matchResult.matchReasons,
          };
        })
        .filter((m) => m.score > 20)
        .sort((a, b) => b.score - a.score);

      res.status(200).json({
        success: true,
        data: {
          missingCaseId: missing.caseId,
          personName: missing.personName,
          potentialMatches: matches,
          disclaimer:
            'AI match suggestions are assistive indicators only. Human identification and verification by authorized officers is strictly required.',
        },
      });
    } catch (error) {
      next(error);
    }
  }
}
