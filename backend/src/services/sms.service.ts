import axios from 'axios';
import { CONFIG } from '../config';
import { logger } from '../utils/logger';

export interface SendSmsResult {
  success: boolean;
  provider: string;
  isDevelopmentMode: boolean;
  messageId?: string;
  warning?: string;
  debugOtp?: string; // ONLY provided when isDevelopmentMode is true
}

export class SmsService {
  /**
   * Normalizes Indian mobile number to format 91XXXXXXXXXX
   */
  public static normalizePhoneNumber(phone: string): string {
    const cleaned = phone.replace(/[^0-9]/g, '');
    if (cleaned.length === 10) {
      return `91${cleaned}`;
    }
    if (cleaned.length === 12 && cleaned.startsWith('91')) {
      return cleaned;
    }
    return cleaned;
  }

  /**
   * Sends an OTP SMS via MSG91 / Fast2SMS OTP API or handles explicit development fallback
   */
  public static async sendOtp(phone: string, otp: string): Promise<SendSmsResult> {
    const normalizedPhone = this.normalizePhoneNumber(phone);
    const hasMsg91 = Boolean(CONFIG.MSG91_AUTH_KEY && CONFIG.MSG91_TEMPLATE_ID);
    const hasFast2Sms = Boolean(CONFIG.FAST2SMS_API_KEY);

    // 1. Try Fast2SMS if configured (Instant Indian SMS gateway)
    if (hasFast2Sms) {
      // Try Quick Route ('q') first
      try {
        const response = await axios.post(
          'https://www.fast2sms.com/dev/bulkV2',
          {
            route: 'q',
            message: `Your KumbhSetu verification OTP code is: ${otp}. Valid for 10 minutes.`,
            language: 'english',
            numbers: normalizedPhone.slice(-10),
          },
          {
            headers: {
              authorization: CONFIG.FAST2SMS_API_KEY,
              'Content-Type': 'application/json',
            },
            timeout: 10000,
          }
        );

        if (response.data && response.data.return === true) {
          logger.sms(`Successfully dispatched real SMS OTP to ${normalizedPhone} via Fast2SMS Quick Route`);
          return {
            success: true,
            provider: 'fast2sms',
            isDevelopmentMode: false,
            messageId: response.data.request_id || 'fast2sms-q-ok',
          };
        }
      } catch (fErr: any) {
        logger.error(`Fast2SMS Quick Route note for ${normalizedPhone}: ${fErr.response?.data?.message || fErr.message}`);
      }

      // Try OTP Route ('otp')
      try {
        const response = await axios.post(
          'https://www.fast2sms.com/dev/bulkV2',
          {
            route: 'otp',
            variables_values: otp,
            numbers: normalizedPhone.slice(-10),
          },
          {
            headers: {
              authorization: CONFIG.FAST2SMS_API_KEY,
              'Content-Type': 'application/json',
            },
            timeout: 10000,
          }
        );

        if (response.data && response.data.return === true) {
          logger.sms(`Successfully dispatched real SMS OTP to ${normalizedPhone} via Fast2SMS OTP Route`);
          return {
            success: true,
            provider: 'fast2sms',
            isDevelopmentMode: false,
            messageId: response.data.request_id || 'fast2sms-otp-ok',
          };
        }
      } catch (fErr: any) {
        logger.error(`Fast2SMS OTP Route note for ${normalizedPhone}: ${fErr.response?.data?.message || fErr.message}`);
      }
    }

    // 2. Try MSG91 if configured
    if (hasMsg91) {
      try {
        const response = await axios.post(
          'https://api.msg91.com/api/v5/otp',
          {
            template_id: CONFIG.MSG91_TEMPLATE_ID,
            mobile: normalizedPhone,
            otp: otp,
            sender: CONFIG.MSG91_SENDER_ID || 'KUMBHS',
          },
          {
            headers: {
              authkey: CONFIG.MSG91_AUTH_KEY,
              'Content-Type': 'application/json',
            },
            timeout: 10000,
          }
        );

        if (response.data && (response.data.type === 'success' || response.status === 200)) {
          logger.sms(`Successfully sent real SMS OTP to ${normalizedPhone} via MSG91`, {
            messageId: response.data.message,
          });

          return {
            success: true,
            provider: 'msg91',
            isDevelopmentMode: false,
            messageId: response.data.message || 'msg91-ok',
          };
        }
      } catch (error: any) {
        logger.error(`Failed to send real SMS OTP via MSG91 to ${normalizedPhone}`, error.message);
      }
    }

    // If neither configured or real gateways failed in development
    if (CONFIG.NODE_ENV === 'production' && (hasMsg91 || hasFast2Sms)) {
      throw new Error(`SMS Gateway Error: Failed to dispatch real OTP to mobile number`);
    }

    const warningMessage =
      'Real SMS Gateway credentials (MSG91 or Fast2SMS) not active. Operating in DEVELOPMENT OTP MODE. Check on-screen OTP.';
    
    logger.warn(warningMessage, { phone: normalizedPhone });
    logger.sms(`[DEV MODE OTP] For mobile: ${normalizedPhone} -> Generated OTP is: ${otp}`);

    return {
      success: true,
      provider: 'development_fallback',
      isDevelopmentMode: true,
      warning: warningMessage,
      debugOtp: otp,
    };
  }

  /**
   * General notification SMS dispatch (for critical SOS alerts, reunion notifications)
   */
  public static async sendGeneralNotification(phone: string, message: string): Promise<boolean> {
    const normalizedPhone = this.normalizePhoneNumber(phone);
    if (!CONFIG.MSG91_AUTH_KEY) {
      logger.warn(`SMS Notification skipped (No MSG91 Auth Key): To ${normalizedPhone}: "${message}"`);
      return false;
    }

    try {
      await axios.post(
        'https://api.msg91.com/api/v5/flow/',
        {
          sender: CONFIG.MSG91_SENDER_ID || 'KUMBHS',
          mobiles: normalizedPhone,
          message: message,
        },
        {
          headers: {
            authkey: CONFIG.MSG91_AUTH_KEY,
            'Content-Type': 'application/json',
          },
          timeout: 10000,
        }
      );
      return true;
    } catch (err: any) {
      logger.error(`Failed to dispatch general SMS notification to ${normalizedPhone}`, err.message);
      return false;
    }
  }

  /**
   * Returns current SMS Gateway operational status
   */
  public static getGatewayStatus() {
    const isConfigured = Boolean(CONFIG.MSG91_AUTH_KEY && CONFIG.MSG91_TEMPLATE_ID);
    return {
      provider: CONFIG.SMS_PROVIDER,
      isConfigured,
      senderId: CONFIG.MSG91_SENDER_ID || 'KUMBHS',
      templateConfigured: Boolean(CONFIG.MSG91_TEMPLATE_ID),
      environment: CONFIG.NODE_ENV,
      isDevelopmentMode: !isConfigured && CONFIG.NODE_ENV !== 'production',
      statusNotice: isConfigured
        ? 'Real MSG91 SMS Gateway connected. OTPs are delivered via real SMS to Indian mobile numbers.'
        : CONFIG.NODE_ENV === 'production'
        ? 'MSG91 credentials missing in production. SMS delivery will fail until credentials are provided.'
        : 'Development Mode active. Real SMS is not dispatched. Test OTP is provided in debug console/response.',
    };
  }
}
