import crypto from 'crypto';
import prisma from '../config/prisma';
import { SmsService } from './sms.service';

export class OtpService {
  private static OTP_EXPIRY_MINUTES = 5;
  private static MAX_ATTEMPTS = 5;
  private static RESEND_COOLDOWN_SECONDS = 60;

  /**
   * Hashes the 6-digit OTP using SHA-256
   */
  public static hashOtp(otp: string): string {
    return crypto.createHash('sha256').update(otp).digest('hex');
  }

  /**
   * Generates a cryptographically secure 6-digit numeric OTP
   */
  public static generateSixDigitOtp(): string {
    const buffer = crypto.randomBytes(4);
    const randomNumber = buffer.readUInt32BE(0);
    // Guarantee 6 digits: 100000 - 999999
    const otp = (100000 + (randomNumber % 900000)).toString();
    return otp;
  }

  /**
   * Requests an OTP for a mobile number and dispatches it via SMS
   */
  public static async requestOtp(phone: string, purpose: string = 'LOGIN') {
    const normalizedPhone = SmsService.normalizePhoneNumber(phone);

    // Check recent OTP request for rate-limiting / resend cooldown
    const existingOtp = await prisma.oTPVerification.findFirst({
      where: {
        phone: normalizedPhone,
        verified: false,
      },
      orderBy: { createdAt: 'desc' },
    });

    if (existingOtp) {
      const timeSinceLastOtp = (Date.now() - existingOtp.createdAt.getTime()) / 1000;
      if (timeSinceLastOtp < this.RESEND_COOLDOWN_SECONDS) {
        const remainingSeconds = Math.ceil(this.RESEND_COOLDOWN_SECONDS - timeSinceLastOtp);
        throw new Error(`Please wait ${remainingSeconds} seconds before requesting a new OTP.`);
      }
    }

    // Invalidate prior unverified OTPs for this phone
    await prisma.oTPVerification.updateMany({
      where: {
        phone: normalizedPhone,
        verified: false,
      },
      data: {
        verified: true, // mark old as consumed so they cannot be reused
      },
    });

    const plainOtp = this.generateSixDigitOtp();
    const otpHash = this.hashOtp(plainOtp);
    const expiresAt = new Date(Date.now() + this.OTP_EXPIRY_MINUTES * 60 * 1000);

    // Save hash to database
    await prisma.oTPVerification.create({
      data: {
        phone: normalizedPhone,
        otpHash,
        attempts: 0,
        expiresAt,
        verified: false,
        purpose,
      },
    });

    // Send via SMS Service
    const smsResult = await SmsService.sendOtp(normalizedPhone, plainOtp);

    return {
      phone: normalizedPhone,
      expiresAt,
      cooldownSeconds: this.RESEND_COOLDOWN_SECONDS,
      provider: smsResult.provider,
      isDevelopmentMode: smsResult.isDevelopmentMode,
      warning: smsResult.warning,
      debugOtp: smsResult.debugOtp, // provided only in non-production dev mode
    };
  }

  /**
   * Verifies an OTP entered by the user
   */
  public static async verifyOtp(phone: string, inputOtp: string, purpose: string = 'LOGIN') {
    const normalizedPhone = SmsService.normalizePhoneNumber(phone);
    const otpHash = this.hashOtp(inputOtp.trim());

    const record = await prisma.oTPVerification.findFirst({
      where: {
        phone: normalizedPhone,
        verified: false,
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!record) {
      throw new Error('No active OTP found for this mobile number. Please request a new OTP.');
    }

    // Check expiry
    if (new Date() > record.expiresAt) {
      throw new Error('OTP has expired. Please request a new OTP.');
    }

    // Check max attempts
    if (record.attempts >= this.MAX_ATTEMPTS) {
      throw new Error('Maximum verification attempts exceeded. Please request a new OTP.');
    }

    // Validate hash
    if (record.otpHash !== otpHash) {
      await prisma.oTPVerification.update({
        where: { id: record.id },
        data: { attempts: { increment: 1 } },
      });
      const remaining = this.MAX_ATTEMPTS - (record.attempts + 1);
      throw new Error(`Invalid OTP. ${remaining} attempts remaining.`);
    }

    // Mark as verified & consumed
    await prisma.oTPVerification.update({
      where: { id: record.id },
      data: { verified: true },
    });

    return {
      verified: true,
      phone: normalizedPhone,
      purpose: record.purpose,
    };
  }
}
