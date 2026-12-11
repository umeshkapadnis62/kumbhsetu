import { Request, Response, NextFunction } from 'express';
import prisma from '../config/prisma';

export class AnalyticsController {
  /**
   * System-Wide Metrics and Analytics for Super Admin & Dept Admins
   */
  public static async getDashboardStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const [
        totalFamilies,
        totalFamilyMembers,
        totalUsers,
        verifiedUsers,
        totalSos,
        pendingSos,
        resolvedSos,
        totalMissing,
        reunitedMissing,
        openMissing,
        totalComplaints,
        resolvedComplaints,
        totalLostItems,
        totalFoundItems,
        returnedFoundItems,
        totalOfficers,
        totalVolunteers,
        totalDepartments,
      ] = await Promise.all([
        prisma.family.count(),
        prisma.familyMember.count(),
        prisma.user.count(),
        prisma.user.count({ where: { isPhoneVerified: true } }),
        prisma.emergencyRequest.count(),
        prisma.emergencyRequest.count({ where: { status: 'PENDING' } }),
        prisma.emergencyRequest.count({ where: { status: 'RESOLVED' } }),
        prisma.missingPersonReport.count(),
        prisma.missingPersonReport.count({ where: { status: 'REUNITED' } }),
        prisma.missingPersonReport.count({ where: { status: { notIn: ['REUNITED', 'CLOSED'] } } }),
        prisma.complaint.count(),
        prisma.complaint.count({ where: { status: 'RESOLVED' } }),
        prisma.lostItem.count(),
        prisma.foundItem.count(),
        prisma.foundItem.count({ where: { status: 'RETURNED' } }),
        prisma.user.count({ where: { role: 'SECURITY_OFFICER' } }),
        prisma.user.count({ where: { role: 'VOLUNTEER' } }),
        prisma.department.count(),
      ]);

      // Category breakdown for complaints
      const complaintsByCategory = await prisma.complaint.groupBy({
        by: ['category'],
        _count: { id: true },
      });

      // Category breakdown for SOS
      const sosByCategory = await prisma.emergencyRequest.groupBy({
        by: ['category'],
        _count: { id: true },
      });

      // Missing person status breakdown
      const missingByStatus = await prisma.missingPersonReport.groupBy({
        by: ['status'],
        _count: { id: true },
      });

      // Daily registrations over last 7 days from actual database records
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
      sevenDaysAgo.setHours(0, 0, 0, 0);

      const recentFamilies = await prisma.family.findMany({
        where: { createdAt: { gte: sevenDaysAgo } },
        select: { createdAt: true },
      });

      const recentMembers = await prisma.familyMember.findMany({
        where: { createdAt: { gte: sevenDaysAgo } },
        select: { createdAt: true },
      });

      // Group by day name (e.g. "Mon", "Tue")
      const dayMap: Record<string, { families: number; visitors: number; label: string }> = {};
      for (let i = 0; i < 7; i++) {
        const d = new Date(sevenDaysAgo);
        d.setDate(d.getDate() + i);
        const key = d.toISOString().split('T')[0];
        const label = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        dayMap[key] = { families: 0, visitors: 0, label };
      }

      recentFamilies.forEach((f) => {
        const key = f.createdAt.toISOString().split('T')[0];
        if (dayMap[key]) dayMap[key].families++;
      });

      recentMembers.forEach((m) => {
        const key = m.createdAt.toISOString().split('T')[0];
        if (dayMap[key]) dayMap[key].visitors++;
      });

      const dailyTrends = Object.values(dayMap);

      // OTP Verification rate
      const totalOtps = await prisma.oTPVerification.count();
      const verifiedOtps = await prisma.oTPVerification.count({ where: { verified: true } });
      const otpSuccessRate = totalOtps > 0 ? Math.round((verifiedOtps / totalOtps) * 100) : 100;

      // Department performance
      const departments = await prisma.department.findMany({
        include: {
          _count: {
            select: {
              complaints: true,
              emergencies: true,
              users: true,
            },
          },
        },
      });

      const departmentStats = departments.map((d) => ({
        id: d.id,
        name: d.displayName,
        code: d.name,
        activeStaff: d._count.users,
        totalComplaints: d._count.complaints,
        totalEmergencies: d._count.emergencies,
      }));

      res.status(200).json({
        success: true,
        data: {
          overview: {
            totalFamilies,
            totalFamilyMembers,
            totalVisitors: totalFamilyMembers,
            totalUsers,
            verifiedUsers,
            otpSuccessRate,
            totalOfficers,
            totalVolunteers,
            totalDepartments,
          },
          safety: {
            totalSos,
            pendingSos,
            resolvedSos,
            totalMissing,
            reunitedMissing,
            openMissing,
            totalComplaints,
            resolvedComplaints,
            totalLostItems,
            totalFoundItems,
            returnedFoundItems,
          },
          complaintsByCategory: complaintsByCategory.map((c) => ({
            category: c.category,
            count: c._count.id,
          })),
          sosByCategory: sosByCategory.map((s) => ({
            category: s.category,
            count: s._count.id,
          })),
          missingByStatus: missingByStatus.map((m) => ({
            status: m.status,
            count: m._count.id,
          })),
          dailyTrends,
          departmentStats,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}
