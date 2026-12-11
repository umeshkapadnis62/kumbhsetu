import prisma from '../config/prisma';

export class IdGeneratorService {
  /**
   * Generates a unique Family Super ID like KS-FAM-000128
   */
  public static async generateFamilySuperId(): Promise<string> {
    const count = await prisma.family.count();
    const nextNumber = count + 1;
    let sequence = nextNumber;
    let candidate = `KS-FAM-${sequence.toString().padStart(6, '0')}`;

    // Ensure uniqueness
    while (await prisma.family.findUnique({ where: { superId: candidate } })) {
      sequence += 1;
      candidate = `KS-FAM-${sequence.toString().padStart(6, '0')}`;
    }

    return candidate;
  }

  /**
   * Generates an Individual Visitor ID linked to Family Super ID like KS-FAM-000128 -> KS-VIS-000128-01
   */
  public static async generateVisitorId(familySuperId: string, memberIndex?: number): Promise<string> {
    // Extract base number from KS-FAM-000128 -> 000128
    const baseNumber = familySuperId.replace('KS-FAM-', '');

    if (memberIndex !== undefined) {
      return `KS-VIS-${baseNumber}-${memberIndex.toString().padStart(2, '0')}`;
    }

    // Determine current member count in family
    const family = await prisma.family.findUnique({
      where: { superId: familySuperId },
      include: { members: true },
    });

    const index = (family?.members.length || 0) + 1;
    let candidate = `KS-VIS-${baseNumber}-${index.toString().padStart(2, '0')}`;
    let offset = index;

    while (await prisma.familyMember.findUnique({ where: { visitorId: candidate } })) {
      offset += 1;
      candidate = `KS-VIS-${baseNumber}-${offset.toString().padStart(2, '0')}`;
    }

    return candidate;
  }

  /**
   * Generates a Missing Person Case ID like KS-MIS-000125
   */
  public static async generateMissingCaseId(): Promise<string> {
    const count = await prisma.missingPersonReport.count();
    const nextNumber = count + 1;
    let sequence = nextNumber;
    let candidate = `KS-MIS-${sequence.toString().padStart(6, '0')}`;

    while (await prisma.missingPersonReport.findUnique({ where: { caseId: candidate } })) {
      sequence += 1;
      candidate = `KS-MIS-${sequence.toString().padStart(6, '0')}`;
    }

    return candidate;
  }

  /**
   * Generates a Found Person Case ID like KS-FND-000084
   */
  public static async generateFoundCaseId(): Promise<string> {
    const count = await prisma.foundPersonReport.count();
    const nextNumber = count + 1;
    let sequence = nextNumber;
    let candidate = `KS-FND-${sequence.toString().padStart(6, '0')}`;

    while (await prisma.foundPersonReport.findUnique({ where: { caseId: candidate } })) {
      sequence += 1;
      candidate = `KS-FND-${sequence.toString().padStart(6, '0')}`;
    }

    return candidate;
  }

  /**
   * Generates an Emergency SOS Case ID like KS-SOS-000042
   */
  public static async generateSosCaseId(): Promise<string> {
    const count = await prisma.emergencyRequest.count();
    const nextNumber = count + 1;
    let sequence = nextNumber;
    let candidate = `KS-SOS-${sequence.toString().padStart(6, '0')}`;

    while (await prisma.emergencyRequest.findUnique({ where: { caseId: candidate } })) {
      sequence += 1;
      candidate = `KS-SOS-${sequence.toString().padStart(6, '0')}`;
    }

    return candidate;
  }

  /**
   * Generates a Complaint ID like KS-CMP-000311
   */
  public static async generateComplaintId(): Promise<string> {
    const count = await prisma.complaint.count();
    const nextNumber = count + 1;
    let sequence = nextNumber;
    let candidate = `KS-CMP-${sequence.toString().padStart(6, '0')}`;

    while (await prisma.complaint.findUnique({ where: { complaintId: candidate } })) {
      sequence += 1;
      candidate = `KS-CMP-${sequence.toString().padStart(6, '0')}`;
    }

    return candidate;
  }

  /**
   * Generates a Lost Item ID like KS-LST-000192
   */
  public static async generateLostItemId(): Promise<string> {
    const count = await prisma.lostItem.count();
    const nextNumber = count + 1;
    let sequence = nextNumber;
    let candidate = `KS-LST-${sequence.toString().padStart(6, '0')}`;

    while (await prisma.lostItem.findUnique({ where: { itemId: candidate } })) {
      sequence += 1;
      candidate = `KS-LST-${sequence.toString().padStart(6, '0')}`;
    }

    return candidate;
  }

  /**
   * Generates a Found Item ID like KS-FND-000192
   */
  public static async generateFoundItemId(): Promise<string> {
    const count = await prisma.foundItem.count();
    const nextNumber = count + 1;
    let sequence = nextNumber;
    let candidate = `KS-FND-${sequence.toString().padStart(6, '0')}`;

    while (await prisma.foundItem.findUnique({ where: { itemId: candidate } })) {
      sequence += 1;
      candidate = `KS-FND-${sequence.toString().padStart(6, '0')}`;
    }

    return candidate;
  }
}
