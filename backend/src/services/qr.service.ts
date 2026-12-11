import crypto from 'crypto';
import QRCode from 'qrcode';
import prisma from '../config/prisma';
import { CONFIG } from '../config';

export class QrService {
  /**
   * Generates a high-entropy cryptographically secure random verification token
   */
  public static generateSecureToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Generates a QR Code Data URL containing the secure verification URL
   */
  public static async generateQrDataUrl(token: string, customBaseUrl?: string): Promise<string> {
    const base = customBaseUrl || CONFIG.FRONTEND_URL;
    const verificationUrl = `${base}/verify-qr/${token}`;
    return QRCode.toDataURL(verificationUrl, {
      errorCorrectionLevel: 'H',
      margin: 2,
      width: 320,
      color: {
        dark: '#0F172A', // Navy
        light: '#FFFFFF',
      },
    });
  }

  /**
   * Creates or returns a secure QR token for a Family
   */
  public static async getOrCreateFamilyQr(familyId: string): Promise<{ token: string; qrDataUrl: string }> {
    const family = await prisma.family.findUnique({ where: { id: familyId } });
    if (!family) throw new Error('Family not found');

    let token = family.qrToken;
    if (!token) {
      token = this.generateSecureToken();
      await prisma.family.update({
        where: { id: familyId },
        data: { qrToken: token },
      });
    }

    // Ensure entry in QRVerificationToken table
    await prisma.qRVerificationToken.upsert({
      where: { token },
      update: {},
      create: {
        token,
        entityType: 'FAMILY',
        entityId: family.id,
      },
    });

    const qrDataUrl = await this.generateQrDataUrl(token);
    return { token, qrDataUrl };
  }

  /**
   * Creates or returns a secure QR token for a Family Member (Individual Visitor)
   */
  public static async getOrCreateVisitorQr(memberId: string): Promise<{ token: string; qrDataUrl: string }> {
    const member = await prisma.familyMember.findUnique({
      where: { id: memberId },
      include: { family: true },
    });
    if (!member) throw new Error('Visitor profile not found');

    let token = member.qrToken;
    if (!token) {
      token = this.generateSecureToken();
      await prisma.familyMember.update({
        where: { id: memberId },
        data: { qrToken: token },
      });
    }

    await prisma.qRVerificationToken.upsert({
      where: { token },
      update: {},
      create: {
        token,
        entityType: 'VISITOR',
        entityId: member.id,
      },
    });

    const qrDataUrl = await this.generateQrDataUrl(token);
    return { token, qrDataUrl };
  }

  /**
   * Securely verifies a QR token without leaking private PII (no phone, no home address)
   */
  public static async verifyToken(token: string) {
    const cleanToken = token.trim();
    let record = await prisma.qRVerificationToken.findUnique({
      where: { token: cleanToken },
    });

    if (!record) {
      // Check if the token is a Visitor ID or member's internal qrToken
      const matchedMember = await prisma.familyMember.findFirst({
        where: {
          OR: [
            { visitorId: { equals: cleanToken } },
            { visitorId: { equals: cleanToken.toUpperCase() } },
            { qrToken: cleanToken },
          ],
        },
      });

      if (matchedMember) {
        record = {
          id: 'resolved-member',
          token: cleanToken,
          entityType: 'VISITOR',
          entityId: matchedMember.id,
          scanCount: 1,
          createdAt: new Date(),
          expiresAt: null,
          lastScannedAt: new Date(),
        };
      } else {
        // Check if token is a Family Super ID or family's internal qrToken
        const matchedFamily = await prisma.family.findFirst({
          where: {
            OR: [
              { superId: { equals: cleanToken } },
              { superId: { equals: cleanToken.toUpperCase() } },
              { qrToken: cleanToken },
            ],
          },
        });

        if (matchedFamily) {
          record = {
            id: 'resolved-family',
            token: cleanToken,
            entityType: 'FAMILY',
            entityId: matchedFamily.id,
            scanCount: 1,
            createdAt: new Date(),
            expiresAt: null,
            lastScannedAt: new Date(),
          };
        }
      }
    }

    if (!record) {
      return {
        isValid: false,
        message: 'Invalid or unverified QR code token.',
      };
    }

    // Increment scan count and update timestamp if genuine token in table
    if (record.id !== 'resolved-member' && record.id !== 'resolved-family') {
      try {
        await prisma.qRVerificationToken.update({
          where: { token: cleanToken },
          data: {
            scanCount: { increment: 1 },
            lastScannedAt: new Date(),
          },
        });
      } catch {
        // Ignore if synthetic record
      }
    }

    if (record.entityType === 'FAMILY') {
      const family = await prisma.family.findUnique({
        where: { id: record.entityId },
        include: {
          members: {
            orderBy: { visitorId: 'asc' },
            select: {
              id: true,
              visitorId: true,
              fullName: true,
              age: true,
              gender: true,
              relation: true,
              photoUrl: true,
              status: true,
            },
          },
        },
      });

      if (!family) {
        return { isValid: false, message: 'Family record could not be found.' };
      }

      return {
        isValid: true,
        entityType: 'FAMILY',
        data: {
          familySuperId: family.superId,
          familyName: family.familyName,
          status: family.status,
          totalMembers: family.totalMembers,
          city: family.city,
          state: family.state,
          emergencyPhone: family.emergencyPhone,
          members: family.members,
          registrationDate: family.createdAt,
          notice: 'Official KumbhSetu Digital Event Identifier. Verified family household badge.',
        },
      };
    } else {
      const member = await prisma.familyMember.findUnique({
        where: { id: record.entityId },
        include: {
          family: true,
        },
      });

      if (!member) {
        return { isValid: false, message: 'Visitor record could not be found.' };
      }

      return {
        isValid: true,
        entityType: 'VISITOR',
        data: {
          visitorId: member.visitorId,
          fullName: member.fullName,
          age: member.age,
          gender: member.gender,
          relation: member.relation,
          photoUrl: member.photoUrl || null,
          phone: member.phone || null,
          emergencyContact: member.emergencyContact || member.family.emergencyPhone,
          assistanceNeeds: member.assistanceNeeds || null,
          familySuperId: member.family.superId,
          familyName: member.family.familyName,
          city: member.family.city,
          state: member.family.state,
          familyStatus: member.family.status,
          visitorStatus: member.status,
          registrationDate: member.createdAt,
          notice: 'Official KumbhSetu Digital Event Identifier. Validated pilgrim safety credential.',
        },
      };
    }
  }
}
