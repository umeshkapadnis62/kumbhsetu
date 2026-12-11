import { z } from 'zod';

export const phoneSchema = z
  .string()
  .min(10, 'Mobile number must be at least 10 digits')
  .max(15, 'Mobile number cannot exceed 15 digits')
  .regex(/^[0-9+]+$/, 'Mobile number must contain only numeric digits (with optional + country code)');

export const requestOtpSchema = z.object({
  phone: phoneSchema,
  purpose: z.enum(['LOGIN', 'REGISTRATION', 'PASSWORD_RESET', 'FAMILY_TRANSFER']).default('LOGIN'),
});

export const verifyOtpSchema = z.object({
  phone: phoneSchema,
  otp: z.string().length(6, 'OTP must be exactly 6 digits').regex(/^[0-9]{6}$/, 'OTP must be numeric'),
  purpose: z.enum(['LOGIN', 'REGISTRATION', 'PASSWORD_RESET', 'FAMILY_TRANSFER']).default('LOGIN'),
  fullName: z.string().min(2, 'Full name must be at least 2 characters').optional(),
  role: z.string().optional(),
});

export const passwordLoginSchema = z.object({
  identifier: z.string().min(3, 'Mobile number or Visitor ID is required').optional(),
  phone: z.string().optional(),
  password: z.string().min(4, 'Password must be at least 4 characters'),
}).refine(data => !!(data.identifier || data.phone), {
  message: 'Please provide either mobile number or Visitor ID',
  path: ['identifier'],
});

export const registerWithPasswordSchema = z.object({
  phone: phoneSchema,
  password: z.string().min(6, 'Password must be at least 6 characters'),
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  role: z.enum(['VISITOR', 'FAMILY_HEAD', 'VOLUNTEER', 'SECURITY_OFFICER', 'DEPARTMENT_ADMIN', 'SUPER_ADMIN']).default('VISITOR'),
});

export const resetPasswordSchema = z.object({
  phone: phoneSchema,
  otp: z.string().length(6, 'OTP must be 6 digits'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
});

export const registerFamilySchema = z.object({
  familyName: z.string().min(2, 'Family name must be at least 2 characters'),
  primaryPhone: phoneSchema,
  emergencyPhone: phoneSchema,
  password: z.string().min(6, 'Password must be at least 6 characters').optional(),
  address: z.string().optional(),
  city: z.string().min(2, 'City must be provided'),
  state: z.string().min(2, 'State must be provided'),
  pincode: z.string().regex(/^[0-9]{6}$/, 'Pincode must be 6 digits').optional(),
  initialMembers: z
    .array(
      z.object({
        fullName: z.string().min(2, 'Full name required'),
        age: z.number().int().min(0).max(120),
        gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
        relation: z.enum(['HEAD', 'SPOUSE', 'CHILD', 'PARENT', 'SIBLING', 'RELATIVE', 'OTHER']),
        phone: z.string().optional(),
        photoUrl: z.string().optional(),
        assistanceNeeds: z.string().optional(),
      })
    )
    .min(1, 'At least one family member (Family Head) must be included'),
});

export const addFamilyMemberSchema = z.object({
  fullName: z.string().min(2, 'Full name required'),
  age: z.number().int().min(0).max(120),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
  relation: z.enum(['HEAD', 'SPOUSE', 'CHILD', 'PARENT', 'SIBLING', 'RELATIVE', 'OTHER']),
  phone: z.string().optional(),
  photoUrl: z.string().optional(),
  emergencyContact: z.string().optional(),
  assistanceNeeds: z.string().optional(),
});

export const joinFamilyRequestSchema = z.object({
  familySuperId: z.string().regex(/^KS-FAM-[0-9]{6}$/, 'Format must match KS-FAM-XXXXXX'),
  applicantName: z.string().min(2),
  age: z.number().int().min(0).max(120),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
  relation: z.enum(['SPOUSE', 'CHILD', 'PARENT', 'SIBLING', 'RELATIVE', 'OTHER']),
  notes: z.string().optional(),
});

export const createMissingReportSchema = z.object({
  personName: z.string().min(2, 'Name required'),
  age: z.number().int().min(0).max(120),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
  clothingDescription: z.string().min(5, 'Please provide clothing details'),
  physicalDescription: z.string().min(5, 'Please provide physical details'),
  lastSeenLocation: z.string().min(3, 'Last seen location required'),
  lastSeenTime: z.string().or(z.date()),
  photoUrl: z.string().optional(),
  familySuperId: z.string().optional(),
  visitorId: z.string().optional(),
  contactPhone: phoneSchema,
});

export const createFoundReportSchema = z.object({
  approximateAge: z.number().int().min(0).max(120),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
  clothingDescription: z.string().min(5),
  physicalDescription: z.string().min(5),
  currentLocation: z.string().min(3),
  photoUrl: z.string().optional(),
  contactPhone: z.string().optional(),
  notes: z.string().optional(),
});

export const createSosSchema = z.object({
  category: z.enum(['MEDICAL', 'POLICE', 'SECURITY', 'MISSING_CHILD', 'MISSING_FAMILY', 'CROWD', 'OTHER']),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  locationName: z.string().optional(),
  details: z.string().optional(),
});

export const createComplaintSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  category: z.enum([
    'SUSPICIOUS_ACTIVITY',
    'THEFT',
    'HARASSMENT',
    'CROWD_MANAGEMENT',
    'SANITATION',
    'MEDICAL',
    'INFRASTRUCTURE',
    'TRANSPORT',
    'SAFETY_ISSUE',
    'OTHER',
  ]),
  location: z.string().optional(),
  photoUrl: z.string().optional(),
  contactPhone: z.string().optional(),
});

export const createLostItemSchema = z.object({
  itemName: z.string().min(2),
  category: z.enum(['MOBILE', 'WALLET', 'BAG', 'DOCUMENTS', 'JEWELLERY', 'OTHER']),
  description: z.string().min(5),
  locationLost: z.string().min(2),
  dateLost: z.string().or(z.date()),
  photoUrl: z.string().optional(),
  contactPhone: z.string().optional(),
});

export const createFoundItemSchema = z.object({
  itemName: z.string().min(2),
  category: z.enum(['MOBILE', 'WALLET', 'BAG', 'DOCUMENTS', 'JEWELLERY', 'OTHER']),
  description: z.string().min(5),
  locationFound: z.string().min(2),
  dateFound: z.string().or(z.date()),
  custodyLocation: z.string().min(2, 'Help desk or custody post required'),
  photoUrl: z.string().optional(),
});

export const createItemClaimSchema = z.object({
  foundItemId: z.string().uuid(),
  lostItemId: z.string().uuid().optional(),
  proofDescription: z.string().min(10, 'Provide verifiable details proving ownership'),
});

export const createFacilitySchema = z.object({
  name: z.string().min(3),
  category: z.enum([
    'POLICE',
    'HOSPITAL',
    'MEDICAL_CAMP',
    'FIRST_AID',
    'LOST_FOUND',
    'HELP_DESK',
    'TOILET',
    'WATER_POINT',
    'PARKING',
    'TRANSPORT',
    'ENTRY_EXIT',
    'GHAT',
  ]),
  latitude: z.number(),
  longitude: z.number(),
  address: z.string().min(3),
  phone: z.string().optional(),
  operatingHours: z.string().default('24/7'),
  notes: z.string().optional(),
});

export const createAnnouncementSchema = z.object({
  title: z.string().min(5),
  content: z.string().min(10),
  category: z.enum(['URGENT', 'SCHEDULE', 'TRAFFIC', 'CROWD', 'SAFETY', 'GENERAL']),
  priority: z.enum(['NORMAL', 'HIGH', 'CRITICAL']).default('NORMAL'),
  expiresAt: z.string().optional(),
});

export const chatInquirySchema = z.object({
  message: z.string().min(1, 'Message cannot be empty'),
  language: z.enum(['en', 'hi', 'mr']).default('en'),
});
