import request from 'supertest';
import { app } from '../src/server';
import prisma from '../src/config/prisma';
import { OtpService } from '../src/services/otp.service';
import { IdGeneratorService } from '../src/services/idGenerator.service';
import { QrService } from '../src/services/qr.service';
import { AiService } from '../src/services/ai.service';

describe('KumbhSetu Core Architecture & Functionality Tests', () => {
  beforeAll(async () => {
    // Database is already seeded
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('1. Health & Configuration', () => {
    it('should return health check ok', async () => {
      const res = await request(app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ok');
      expect(res.body.platform).toBe('KumbhSetu API');
    });

    it('should return SMS gateway status indicating current configuration', async () => {
      const res = await request(app).get('/api/auth/sms-status');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toBeDefined();
      expect(res.body.data.provider).toBeDefined();
    });
  });

  describe('2. Authentication & Real OTP Workflow', () => {
    const testPhone = '919999000001';
    let generatedOtp: string = '';

    it('should request an OTP in development mode when MSG91 is unconfigured', async () => {
      const res = await request(app)
        .post('/api/auth/otp/request')
        .send({ phone: testPhone, purpose: 'LOGIN' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.isDevelopmentMode).toBe(true);
      expect(res.body.data.debugOtp).toBeDefined();
      expect(res.body.data.debugOtp).toHaveLength(6);
      generatedOtp = res.body.data.debugOtp;
    });

    it('should reject invalid or expired OTP', async () => {
      const res = await request(app)
        .post('/api/auth/otp/verify')
        .send({ phone: testPhone, otp: '000000', purpose: 'LOGIN' });

      expect(res.status).toBe(500);
      expect(res.body.message).toContain('Invalid OTP');
    });

    it('should verify correct OTP and auto-issue JWT tokens', async () => {
      const res = await request(app)
        .post('/api/auth/otp/verify')
        .send({
          phone: testPhone,
          otp: generatedOtp,
          purpose: 'LOGIN',
          fullName: 'Test Pilgrim',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.tokens.accessToken).toBeDefined();
      expect(res.body.data.user.phone).toBe(testPhone);
    });

    it('should login Super Admin via seeded password credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ phone: '919876543210', password: 'Admin@12345' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.role).toBe('SUPER_ADMIN');
      expect(res.body.data.tokens.accessToken).toBeDefined();
    });
  });

  describe('3. Family Super ID & Individual Visitor ID System', () => {
    it('should generate formatted sequential Family Super ID (KS-FAM-XXXXXX)', async () => {
      const superId = await IdGeneratorService.generateFamilySuperId();
      expect(superId).toMatch(/^KS-FAM-[0-9]{6}$/);
    });

    it('should generate formatted Individual Visitor ID (KS-VIS-XXXXXX-YY)', async () => {
      const visitorId = await IdGeneratorService.generateVisitorId('KS-FAM-000101', 5);
      expect(visitorId).toBe('KS-VIS-000101-05');
    });

    it('should register a family and return Super ID with member visitor IDs', async () => {
      // First authenticate test user
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ phone: '919876543210', password: 'Admin@12345' });
      const token = loginRes.body.data.tokens.accessToken;

      // Register new family under a new user with unique phone
      const userPhone = `9198${Date.now().toString().slice(-8)}`;
      const otpRes = await OtpService.requestOtp(userPhone, 'LOGIN');
      const verifyRes = await request(app)
        .post('/api/auth/otp/verify')
        .send({ phone: userPhone, otp: otpRes.debugOtp, purpose: 'LOGIN', fullName: 'Gopal Verma' });

      const gopalToken = verifyRes.body.data.tokens.accessToken;

      const regRes = await request(app)
        .post('/api/families/register')
        .set('Authorization', `Bearer ${gopalToken}`)
        .send({
          familyName: 'Verma Pariwar',
          primaryPhone: userPhone,
          emergencyPhone: '919888777999',
          city: 'Nashik',
          state: 'Maharashtra',
          pincode: '422003',
          initialMembers: [
            { fullName: 'Gopal Verma', age: 44, gender: 'MALE', relation: 'HEAD' },
            { fullName: 'Kavita Verma', age: 40, gender: 'FEMALE', relation: 'SPOUSE' },
          ],
        });

      expect(regRes.status).toBe(201);
      expect(regRes.body.success).toBe(true);
      expect(regRes.body.data.family.superId).toMatch(/^KS-FAM-[0-9]{6}$/);
      expect(regRes.body.data.family.members).toHaveLength(2);
      expect(regRes.body.data.family.members[0].visitorId).toContain('-01');
      expect(regRes.body.data.qrDataUrl).toBeDefined();
    });
  });

  describe('4. Secure QR Token Verification (Privacy Safeguards)', () => {
    it('should verify a valid Family QR token without leaking private PII', async () => {
      const familyToken = 'f7a8c9e1b2d34a5f6e7d8c9b0a1f2e3d'; // Sharma Family token
      const res = await request(app).get(`/api/qr/verify/${familyToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.isValid).toBe(true);
      expect(res.body.data.entityType).toBe('FAMILY');
      expect(res.body.data.data.familySuperId).toBe('KS-FAM-000101');
      // Must NOT expose private telephone number or home address
      expect(res.body.data.data.primaryPhone).toBeUndefined();
      expect(res.body.data.data.address).toBeUndefined();
    });

    it('should verify a valid Visitor QR token safely', async () => {
      const visitorToken = 'mem_token_000101_03'; // Aarav Sharma
      const res = await request(app).get(`/api/qr/verify/${visitorToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.data.visitorId).toBe('KS-VIS-000101-03');
      expect(res.body.data.data.fullName).toBe('Aarav Sharma');
    });
  });

  describe('5. Emergency SOS & Real-time Alerting', () => {
    it('should lodge an emergency SOS request with GPS coordinates and Case ID', async () => {
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ phone: '919876543210', password: 'Admin@12345' });
      const token = loginRes.body.data.tokens.accessToken;

      const res = await request(app)
        .post('/api/emergencies/sos')
        .set('Authorization', `Bearer ${token}`)
        .send({
          category: 'MEDICAL',
          latitude: 19.9975,
          longitude: 73.7898,
          locationName: 'Ram Kund North Steps',
          details: 'Elderly pilgrim feeling dizzy in high temperature',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.emergency.caseId).toMatch(/^KS-SOS-[0-9]{6}$/);
    });
  });

  describe('6. AI-Assisted Matching & Knowledge Engine', () => {
    it('should compute high similarity for matched missing and found person', () => {
      const missing = {
        personName: 'Rohan Gupta',
        age: 8,
        gender: 'MALE',
        clothingDescription: 'Red cartoon t-shirt and grey shorts',
        physicalDescription: 'Small scar near right eyebrow',
        lastSeenLocation: 'Ram Kund Ghat, Nashik',
      };

      const found = {
        approximateAge: 8,
        gender: 'MALE',
        clothingDescription: 'Red t-shirt, grey shorts',
        physicalDescription: 'Boy approx 8 years, scar on forehead',
        currentLocation: 'Ram Kund Police Booth',
      };

      const match = AiService.calculateMissingPersonMatch(missing, found);
      expect(match.score).toBeGreaterThanOrEqual(70);
      expect(match.matchReasons.length).toBeGreaterThan(0);
    });

    it('should classify complaint correctly with AI heuristic classifier', () => {
      const classification = AiService.classifyComplaint(
        'Severe crowd crush and stampede near barricades',
        'People are getting squeezed against the iron barricades at ghat exit gate 2'
      );

      expect(classification.suggestedPriority).toBe('CRITICAL');
      expect(classification.targetDepartment).toBe('EMERGENCY');
    });

    it('should provide verified knowledge responses for pilgrim inquiries', async () => {
      const res = await request(app)
        .post('/api/ai/chat')
        .send({ message: 'What is Family Super ID?', language: 'en' });

      expect(res.status).toBe(200);
      expect(res.body.data.answer).toContain('Family Super ID');
    });
  });

  describe('7. Role-Based Access Control', () => {
    it('should prevent non-admin from accessing Super Admin endpoints', async () => {
      // Create regular visitor token
      const visitorPhone = '919811223344';
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ phone: visitorPhone, password: 'Visitor@12345' });
      const visitorToken = loginRes.body.data.tokens.accessToken;

      const res = await request(app)
        .get('/api/admin/users')
        .set('Authorization', `Bearer ${visitorToken}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toContain('Access denied');
    });
  });
});
