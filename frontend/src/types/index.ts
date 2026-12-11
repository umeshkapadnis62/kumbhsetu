export type UserRole =
  | 'SUPER_ADMIN'
  | 'DEPARTMENT_ADMIN'
  | 'SECURITY_OFFICER'
  | 'VOLUNTEER'
  | 'FAMILY_HEAD'
  | 'VISITOR';

export interface User {
  id: string;
  phone: string;
  email?: string | null;
  fullName: string;
  role: UserRole;
  departmentId?: string | null;
  badgeNumber?: string | null;
  isActive: boolean;
  isPhoneVerified: boolean;
  avatarUrl?: string | null;
  createdAt: string;
  familyHeadOf?: Family | null;
  familyMemberProfiles?: FamilyMember[];
  department?: Department | null;
}

export interface Department {
  id: string;
  name: string;
  displayName: string;
  description?: string | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  headOfficerName?: string | null;
}

export interface Family {
  id: string;
  superId: string; // e.g. KS-FAM-000101
  familyName: string;
  headUserId: string;
  primaryPhone: string;
  emergencyPhone: string;
  address?: string | null;
  city: string;
  state: string;
  pincode?: string | null;
  qrToken: string;
  totalMembers: number;
  status: 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED';
  createdAt: string;
  members?: FamilyMember[];
  joinRequests?: FamilyJoinRequest[];
}

export interface FamilyMember {
  id: string;
  familyId: string;
  visitorId: string; // e.g. KS-VIS-000101-01
  fullName: string;
  age: number;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  relation: 'HEAD' | 'SPOUSE' | 'CHILD' | 'PARENT' | 'SIBLING' | 'RELATIVE' | 'OTHER';
  phone?: string | null;
  emergencyContact?: string | null;
  qrToken: string;
  photoUrl?: string | null;
  assistanceNeeds?: string | null;
  userId?: string | null;
  status: 'ACTIVE' | 'INACTIVE';
  family?: Family;
}

export interface FamilyJoinRequest {
  id: string;
  familyId: string;
  userId: string;
  applicantName: string;
  applicantPhone: string;
  age: number;
  gender: string;
  relation: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  notes?: string | null;
  createdAt: string;
  user?: User;
}

export interface EmergencyRequest {
  id: string;
  caseId: string; // KS-SOS-XXXXXX
  userId: string;
  category: 'MEDICAL' | 'POLICE' | 'SECURITY' | 'MISSING_CHILD' | 'MISSING_FAMILY' | 'CROWD' | 'OTHER';
  latitude?: number | null;
  longitude?: number | null;
  locationName?: string | null;
  details?: string | null;
  status: 'PENDING' | 'ACKNOWLEDGED' | 'ASSIGNED' | 'RESPONDING' | 'RESOLVED' | 'CANCELLED';
  assignedToUserId?: string | null;
  resolutionNotes?: string | null;
  createdAt: string;
  user?: {
    id: string;
    fullName: string;
    phone: string;
  };
  assignedOfficer?: {
    fullName: string;
    phone: string;
    badgeNumber?: string;
  } | null;
}

export interface MissingPersonReport {
  id: string;
  caseId: string; // KS-MIS-XXXXXX
  reporterUserId: string;
  personName: string;
  age: number;
  gender: string;
  clothingDescription: string;
  physicalDescription: string;
  lastSeenLocation: string;
  lastSeenTime: string;
  photoUrl?: string | null;
  familySuperId?: string | null;
  visitorId?: string | null;
  contactPhone: string;
  status:
    | 'SUBMITTED'
    | 'UNDER_REVIEW'
    | 'ASSIGNED'
    | 'SEARCHING'
    | 'POTENTIAL_MATCH'
    | 'VERIFICATION_REQUIRED'
    | 'REUNITED'
    | 'CLOSED';
  assignedToUserId?: string | null;
  aiMatchScore?: number | null;
  aiMatchedFoundId?: string | null;
  resolutionNotes?: string | null;
  createdAt: string;
  reporter?: {
    fullName: string;
    phone: string;
  };
  assignedOfficer?: {
    fullName: string;
    phone: string;
    badgeNumber?: string;
  } | null;
}

export interface FoundPersonReport {
  id: string;
  caseId: string; // KS-FND-XXXXXX
  reporterUserId: string;
  approximateAge: number;
  gender: string;
  clothingDescription: string;
  physicalDescription: string;
  currentLocation: string;
  photoUrl?: string | null;
  status: 'REPORTED' | 'IDENTIFIED' | 'REUNITED' | 'CLOSED';
  contactPhone?: string | null;
  notes?: string | null;
  createdAt: string;
}

export interface Complaint {
  id: string;
  complaintId: string; // KS-CMP-XXXXXX
  userId: string;
  title: string;
  description: string;
  category:
    | 'SUSPICIOUS_ACTIVITY'
    | 'THEFT'
    | 'HARASSMENT'
    | 'CROWD_MANAGEMENT'
    | 'SANITATION'
    | 'MEDICAL'
    | 'INFRASTRUCTURE'
    | 'TRANSPORT'
    | 'SAFETY_ISSUE'
    | 'OTHER';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  aiPrioritySuggestion?: string | null;
  aiCategorySuggestion?: string | null;
  departmentId?: string | null;
  location?: string | null;
  photoUrl?: string | null;
  status: 'SUBMITTED' | 'UNDER_REVIEW' | 'ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED' | 'REJECTED';
  resolutionNotes?: string | null;
  createdAt: string;
  department?: Department | null;
  user?: {
    fullName: string;
    phone: string;
  };
}

export interface LostItem {
  id: string;
  itemId: string;
  userId: string;
  itemName: string;
  category: 'MOBILE' | 'WALLET' | 'BAG' | 'DOCUMENTS' | 'JEWELLERY' | 'OTHER';
  description: string;
  locationLost: string;
  dateLost: string;
  photoUrl?: string | null;
  status: 'REPORTED' | 'MATCH_FOUND' | 'CLAIMED' | 'RETURNED' | 'CLOSED';
  createdAt: string;
}

export interface FoundItem {
  id: string;
  itemId: string;
  userId: string;
  itemName: string;
  category: 'MOBILE' | 'WALLET' | 'BAG' | 'DOCUMENTS' | 'JEWELLERY' | 'OTHER';
  description: string;
  locationFound: string;
  dateFound: string;
  custodyLocation: string;
  photoUrl?: string | null;
  status: 'REPORTED' | 'CLAIMED' | 'RETURNED' | 'DISPOSED';
  createdAt: string;
}

export interface LocationFacility {
  id: string;
  name: string;
  category:
    | 'POLICE'
    | 'HOSPITAL'
    | 'MEDICAL_CAMP'
    | 'FIRST_AID'
    | 'LOST_FOUND'
    | 'HELP_DESK'
    | 'TOILET'
    | 'WATER_POINT'
    | 'PARKING'
    | 'TRANSPORT'
    | 'ENTRY_EXIT'
    | 'GHAT';
  latitude: number;
  longitude: number;
  address: string;
  phone?: string | null;
  operatingHours?: string | null;
  isVerified: boolean;
  notes?: string | null;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: 'URGENT' | 'SCHEDULE' | 'TRAFFIC' | 'CROWD' | 'SAFETY' | 'GENERAL';
  priority: 'NORMAL' | 'HIGH' | 'CRITICAL';
  isPublished: boolean;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'INFO' | 'WARNING' | 'SUCCESS' | 'ALERT' | 'SOS';
  link?: string | null;
  isRead: boolean;
  createdAt: string;
}
