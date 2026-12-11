import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting KumbhSetu Demonstration Seed Data generation...');

  // 1. Create Core Departments
  const departmentsData = [
    {
      name: 'REGISTRATION',
      displayName: 'Pilgrim & Family Registration Department',
      description: 'Coordinates digital family registrations, super IDs, visitor badges, and verification',
      contactPhone: '919876540001',
      headOfficerName: 'Shri R. K. Joshi',
    },
    {
      name: 'SECURITY',
      displayName: 'Police & Security Enforcement Department',
      description: 'Law and order, missing person searches, suspicious incident response, and sector patrolling',
      contactPhone: '919876540002',
      headOfficerName: 'DCP V. S. Patil',
    },
    {
      name: 'EMERGENCY',
      displayName: 'Emergency & Disaster Response Command',
      description: 'Rapid response unit for SOS calls, crowd surges, and urgent evacuation assistance',
      contactPhone: '919876540003',
      headOfficerName: 'Commander S. N. Shinde',
    },
    {
      name: 'MEDICAL',
      displayName: 'Medical Health & First Aid Services',
      description: 'Field hospitals, ghat first-aid clinics, cardiac response units, and ambulance dispatch',
      contactPhone: '919876540004',
      headOfficerName: 'Dr. Anita Deshpande',
    },
    {
      name: 'COMPLAINT',
      displayName: 'Public Grievance & Sanitation Department',
      description: 'Cleanliness complaints, civic infrastructure upkeep, water kiosks, and visitor grievances',
      contactPhone: '919876540005',
      headOfficerName: 'Officer M. K. Pawar',
    },
    {
      name: 'LOST_FOUND',
      displayName: 'Lost & Found Custody Centers',
      description: 'Retrieval, cataloging, safe custody, and verification for misplaced personal belongings',
      contactPhone: '919876540006',
      headOfficerName: 'Inspector Sneha Kadam',
    },
    {
      name: 'EVENT_INFO',
      displayName: 'Information & Public Advisory Department',
      description: 'Official schedule, Shahi Snan timings, transport advisories, and multilingual announcements',
      contactPhone: '919876540007',
      headOfficerName: 'Director P. R. Gaikwad',
    },
  ];

  const deptMap: Record<string, string> = {};

  for (const dept of departmentsData) {
    const created = await prisma.department.upsert({
      where: { name: dept.name },
      update: dept,
      create: dept,
    });
    deptMap[dept.name] = created.id;
  }
  console.log(`✅ Seeded ${departmentsData.length} Departments`);

  // Default hashed password for demo accounts: Admin@12345
  const defaultPasswordHash = await bcrypt.hash('Admin@12345', 10);
  const officerPasswordHash = await bcrypt.hash('Officer@12345', 10);
  const visitorPasswordHash = await bcrypt.hash('Visitor@12345', 10);

  // 2. Create Super Admin
  const superAdmin = await prisma.user.upsert({
    where: { phone: '919876543210' },
    update: {},
    create: {
      phone: '919876543210',
      email: 'admin@kumbhsetu.org',
      fullName: 'Super Administrator',
      role: 'SUPER_ADMIN',
      passwordHash: defaultPasswordHash,
      isPhoneVerified: true,
      badgeNumber: 'KS-ADMIN-01',
    },
  });

  // 3. Create Department Admins
  const deptAdmins = [
    {
      phone: '919876543211',
      email: 'security.admin@kumbhsetu.org',
      fullName: 'Inspector Rajesh Verma',
      role: 'DEPARTMENT_ADMIN',
      departmentId: deptMap['SECURITY'],
      badgeNumber: 'POL-SEC-01',
    },
    {
      phone: '919876543212',
      email: 'emergency.admin@kumbhsetu.org',
      fullName: 'Captain Sunita Rao',
      role: 'DEPARTMENT_ADMIN',
      departmentId: deptMap['EMERGENCY'],
      badgeNumber: 'EMR-CMD-01',
    },
    {
      phone: '919876543213',
      email: 'registration.admin@kumbhsetu.org',
      fullName: 'Anand Kulkarni',
      role: 'DEPARTMENT_ADMIN',
      departmentId: deptMap['REGISTRATION'],
      badgeNumber: 'REG-MGR-01',
    },
    {
      phone: '919876543214',
      email: 'complaint.admin@kumbhsetu.org',
      fullName: 'Meera Deshmukh',
      role: 'DEPARTMENT_ADMIN',
      departmentId: deptMap['COMPLAINT'],
      badgeNumber: 'CMP-OFF-01',
    },
  ];

  for (const adm of deptAdmins) {
    await prisma.user.upsert({
      where: { phone: adm.phone },
      update: {},
      create: {
        ...adm,
        passwordHash: officerPasswordHash,
        isPhoneVerified: true,
      },
    });
  }

  // 4. Create Security Officer & Volunteers
  const fieldStaff = [
    {
      phone: '919876543220',
      email: 'officer.vikram@kumbhsetu.org',
      fullName: 'Sub-Inspector Vikram Rathore',
      role: 'SECURITY_OFFICER',
      departmentId: deptMap['SECURITY'],
      badgeNumber: 'POL-OFF-104',
    },
    {
      phone: '919876543221',
      email: 'volunteer.priya@kumbhsetu.org',
      fullName: 'Priya Deshmukh (Volunteer Lead)',
      role: 'VOLUNTEER',
      departmentId: deptMap['REGISTRATION'],
      badgeNumber: 'VOL-NSK-201',
    },
  ];

  let officerVikram: any = null;
  for (const staff of fieldStaff) {
    const created = await prisma.user.upsert({
      where: { phone: staff.phone },
      update: {},
      create: {
        ...staff,
        passwordHash: officerPasswordHash,
        isPhoneVerified: true,
      },
    });
    if (staff.role === 'SECURITY_OFFICER') officerVikram = created;
  }
  console.log(`✅ Seeded Super Admin, Department Admins & Field Officers`);

  // 5. Create Sample Family Heads and Families
  // Family 1: Sharma Family (KS-FAM-000101)
  const familyHeadSharma = await prisma.user.upsert({
    where: { phone: '919811223344' },
    update: {},
    create: {
      phone: '919811223344',
      email: 'ramesh.sharma@example.com',
      fullName: 'Ramesh Sharma',
      role: 'FAMILY_HEAD',
      passwordHash: visitorPasswordHash,
      isPhoneVerified: true,
    },
  });

  const family1Token = 'f7a8c9e1b2d34a5f6e7d8c9b0a1f2e3d';
  const family1 = await prisma.family.upsert({
    where: { superId: 'KS-FAM-000101' },
    update: {},
    create: {
      superId: 'KS-FAM-000101',
      familyName: 'Sharma Family (Indore)',
      headUserId: familyHeadSharma.id,
      primaryPhone: '919811223344',
      emergencyPhone: '919811223399',
      address: '42, Saket Nagar',
      city: 'Indore',
      state: 'Madhya Pradesh',
      pincode: '452001',
      qrToken: family1Token,
      totalMembers: 4,
      status: 'ACTIVE',
    },
  });

  await prisma.qRVerificationToken.upsert({
    where: { token: family1Token },
    update: {},
    create: {
      token: family1Token,
      entityType: 'FAMILY',
      entityId: family1.id,
    },
  });

  // Individual Family Member User: Sunita Sharma (Spouse)
  const visitorSunita = await prisma.user.upsert({
    where: { phone: '919811223399' },
    update: {},
    create: {
      phone: '919811223399',
      email: 'sunita.sharma@example.com',
      fullName: 'Sunita Sharma',
      role: 'VISITOR',
      passwordHash: visitorPasswordHash,
      isPhoneVerified: true,
    },
  });

  // Members for Family 1
  const family1Members = [
    {
      visitorId: 'KS-VIS-000101-01',
      fullName: 'Ramesh Sharma',
      age: 48,
      gender: 'MALE',
      relation: 'HEAD',
      phone: '919811223344',
      userId: familyHeadSharma.id,
      qrToken: 'mem_token_000101_01',
    },
    {
      visitorId: 'KS-VIS-000101-02',
      fullName: 'Sunita Sharma',
      age: 45,
      gender: 'FEMALE',
      relation: 'SPOUSE',
      phone: '919811223399',
      userId: visitorSunita.id,
      qrToken: 'mem_token_000101_02',
    },
    {
      visitorId: 'KS-VIS-000101-03',
      fullName: 'Aarav Sharma',
      age: 10,
      gender: 'MALE',
      relation: 'CHILD',
      assistanceNeeds: 'Child - keep in sight',
      qrToken: 'mem_token_000101_03',
    },
    {
      visitorId: 'KS-VIS-000101-04',
      fullName: 'Shanti Devi Sharma',
      age: 72,
      gender: 'FEMALE',
      relation: 'PARENT',
      assistanceNeeds: 'Wheelchair assistance required at ghats',
      qrToken: 'mem_token_000101_04',
    },
  ];

  for (const m of family1Members) {
    const createdMember = await prisma.familyMember.upsert({
      where: { visitorId: m.visitorId },
      update: {},
      create: {
        familyId: family1.id,
        visitorId: m.visitorId,
        fullName: m.fullName,
        age: m.age,
        gender: m.gender,
        relation: m.relation,
        phone: m.phone || null,
        emergencyContact: '919811223399',
        qrToken: m.qrToken,
        assistanceNeeds: m.assistanceNeeds || null,
        userId: m.userId || null,
      },
    });

    await prisma.qRVerificationToken.upsert({
      where: { token: m.qrToken },
      update: {},
      create: {
        token: m.qrToken,
        entityType: 'VISITOR',
        entityId: createdMember.id,
      },
    });
  }

  // Family 2: Patil Family (KS-FAM-000102)
  const familyHeadPatil = await prisma.user.upsert({
    where: { phone: '919822334455' },
    update: {},
    create: {
      phone: '919822334455',
      email: 'eknath.patil@example.com',
      fullName: 'Eknath Patil',
      role: 'FAMILY_HEAD',
      passwordHash: visitorPasswordHash,
      isPhoneVerified: true,
    },
  });

  const family2Token = 'a1b2c3d4e5f6789012345678abcdef01';
  const family2 = await prisma.family.upsert({
    where: { superId: 'KS-FAM-000102' },
    update: {},
    create: {
      superId: 'KS-FAM-000102',
      familyName: 'Patil Family (Pune)',
      headUserId: familyHeadPatil.id,
      primaryPhone: '919822334455',
      emergencyPhone: '919822334466',
      address: '15, Shivaji Road',
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '411002',
      qrToken: family2Token,
      totalMembers: 3,
      status: 'ACTIVE',
    },
  });

  await prisma.qRVerificationToken.upsert({
    where: { token: family2Token },
    update: {},
    create: {
      token: family2Token,
      entityType: 'FAMILY',
      entityId: family2.id,
    },
  });

  const family2Members = [
    {
      visitorId: 'KS-VIS-000102-01',
      fullName: 'Eknath Patil',
      age: 52,
      gender: 'MALE',
      relation: 'HEAD',
      phone: '919822334455',
      userId: familyHeadPatil.id,
      qrToken: 'mem_token_000102_01',
    },
    {
      visitorId: 'KS-VIS-000102-02',
      fullName: 'Anandi Patil',
      age: 49,
      gender: 'FEMALE',
      relation: 'SPOUSE',
      phone: '919822334466',
      qrToken: 'mem_token_000102_02',
    },
    {
      visitorId: 'KS-VIS-000102-03',
      fullName: 'Ganesh Patil',
      age: 22,
      gender: 'MALE',
      relation: 'CHILD',
      phone: '919822334477',
      qrToken: 'mem_token_000102_03',
    },
  ];

  for (const m of family2Members) {
    const createdMember = await prisma.familyMember.upsert({
      where: { visitorId: m.visitorId },
      update: {},
      create: {
        familyId: family2.id,
        visitorId: m.visitorId,
        fullName: m.fullName,
        age: m.age,
        gender: m.gender,
        relation: m.relation,
        phone: m.phone || null,
        emergencyContact: '919822334466',
        qrToken: m.qrToken,
        userId: m.userId || null,
      },
    });

    await prisma.qRVerificationToken.upsert({
      where: { token: m.qrToken },
      update: {},
      create: {
        token: m.qrToken,
        entityType: 'VISITOR',
        entityId: createdMember.id,
      },
    });
  }
  console.log(`✅ Seeded Families KS-FAM-000101 and KS-FAM-000102 with Visitor IDs`);

  // 6. Seed Missing Person & Found Person Records with AI Match
  const missingCase1 = await prisma.missingPersonReport.upsert({
    where: { caseId: 'KS-MIS-000001' },
    update: {},
    create: {
      caseId: 'KS-MIS-000001',
      reporterUserId: familyHeadSharma.id,
      personName: 'Aarav Sharma',
      age: 10,
      gender: 'MALE',
      clothingDescription: 'Bright yellow cotton kurta with white pajama and blue sports sandals',
      physicalDescription: 'Fair complexion, height approx 4ft 2in, wearing a red sacred thread on right wrist',
      lastSeenLocation: 'Ram Kund Ghat steps near Panchavati bridge',
      lastSeenTime: new Date(Date.now() - 3 * 3600 * 1000), // 3 hours ago
      familySuperId: 'KS-FAM-000101',
      visitorId: 'KS-VIS-000101-03',
      contactPhone: '919811223344',
      status: 'POTENTIAL_MATCH',
      assignedToUserId: officerVikram?.id,
      aiMatchScore: 85,
    },
  });

  const foundCase1 = await prisma.foundPersonReport.upsert({
    where: { caseId: 'KS-FND-000001' },
    update: {},
    create: {
      caseId: 'KS-FND-000001',
      reporterUserId: superAdmin.id,
      approximateAge: 10,
      gender: 'MALE',
      clothingDescription: 'Yellow kurta and white pajama, blue sandals',
      physicalDescription: 'Height approx 4ft, speaking Hindi, separated during morning snan',
      currentLocation: 'Police Assistance Center 2, Ram Kund Ghat, Panchavati',
      contactPhone: '919876543220',
      status: 'REPORTED',
      notes: 'Child safely seated at assistance booth drinking water, under care of Sub-Inspector Vikram Rathore',
    },
  });

  // Link AI match
  await prisma.missingPersonReport.update({
    where: { id: missingCase1.id },
    data: { aiMatchedFoundId: foundCase1.id },
  });

  console.log(`✅ Seeded Missing Person KS-MIS-000001 & Found Person KS-FND-000001 with 85% match`);

  // 7. Seed Emergency SOS Requests
  await prisma.emergencyRequest.upsert({
    where: { caseId: 'KS-SOS-000001' },
    update: {},
    create: {
      caseId: 'KS-SOS-000001',
      userId: familyHeadPatil.id,
      category: 'MEDICAL',
      latitude: 19.9324,
      longitude: 73.5307,
      locationName: 'Kushavarta Kund East Pavilion, Trimbakeshwar',
      details: 'Elderly pilgrim collapsed due to dehydration and breathlessness in the queuing enclosure',
      status: 'RESPONDING',
      assignedToUserId: officerVikram?.id,
      assignedDepartmentId: deptMap['EMERGENCY'],
    },
  });

  await prisma.emergencyRequest.upsert({
    where: { caseId: 'KS-SOS-000002' },
    update: {},
    create: {
      caseId: 'KS-SOS-000002',
      userId: familyHeadSharma.id,
      category: 'MISSING_CHILD',
      latitude: 19.9975,
      longitude: 73.7898,
      locationName: 'Ram Kund main bathing barricade, Nashik',
      details: 'Lost sight of 10-year-old child during crowd movement near Ganga Godavari Temple',
      status: 'ASSIGNED',
      assignedToUserId: officerVikram?.id,
      assignedDepartmentId: deptMap['SECURITY'],
    },
  });
  console.log(`✅ Seeded Emergency SOS requests KS-SOS-000001 and KS-SOS-000002`);

  // 8. Seed Complaints
  await prisma.complaint.upsert({
    where: { complaintId: 'KS-CMP-000001' },
    update: {},
    create: {
      complaintId: 'KS-CMP-000001',
      userId: familyHeadPatil.id,
      title: 'Water clogging and overflow near mobile toilet block 4',
      description: 'Sewage overflow blocking pedestrian passage towards Kushavarta Kund main gate',
      category: 'SANITATION',
      priority: 'MEDIUM',
      aiPrioritySuggestion: 'MEDIUM',
      aiCategorySuggestion: 'SANITATION',
      departmentId: deptMap['COMPLAINT'],
      location: 'Trimbakeshwar Approach Road, Sector 3',
      status: 'IN_PROGRESS',
    },
  });

  await prisma.complaint.upsert({
    where: { complaintId: 'KS-CMP-000002' },
    update: {},
    create: {
      complaintId: 'KS-CMP-000002',
      userId: familyHeadSharma.id,
      title: 'Suspicious unattended steel suitcase near shoe stand',
      description: 'An unclaimed silver metal case has been lying near Ram Kund footwear counter 2 for 45 minutes',
      category: 'SUSPICIOUS_ACTIVITY',
      priority: 'HIGH',
      aiPrioritySuggestion: 'HIGH',
      aiCategorySuggestion: 'SUSPICIOUS_ACTIVITY',
      departmentId: deptMap['SECURITY'],
      location: 'Ram Kund Ghat, Panchavati',
      status: 'ASSIGNED',
    },
  });
  console.log(`✅ Seeded Complaints KS-CMP-000001 and KS-CMP-000002`);

  // 9. Seed Lost & Found Items
  await prisma.lostItem.upsert({
    where: { itemId: 'KS-LST-000001' },
    update: {},
    create: {
      itemId: 'KS-LST-000001',
      userId: familyHeadSharma.id,
      itemName: 'Brown Leather Men Wallet',
      category: 'WALLET',
      description: 'Titan brand brown leather wallet containing Aadhaar card, SBI ATM card, and bus pass',
      locationLost: 'Ram Kund Ghat changing room area',
      dateLost: new Date(Date.now() - 24 * 3600 * 1000),
      contactPhone: '919811223344',
      status: 'REPORTED',
    },
  });

  await prisma.foundItem.upsert({
    where: { itemId: 'KS-FND-000001' },
    update: {},
    create: {
      itemId: 'KS-FND-000001',
      userId: superAdmin.id,
      itemName: 'Black Samsung Galaxy M32 Smartphone',
      category: 'MOBILE',
      description: 'Black Samsung smartphone with transparent silicon cover having a picture of Sai Baba inside',
      locationFound: 'Trimbakeshwar ST Bus Stand Platform 4',
      dateFound: new Date(Date.now() - 12 * 3600 * 1000),
      custodyLocation: 'Trimbakeshwar Bus Stand Lost & Found Center',
      status: 'REPORTED',
    },
  });

  // 10. Seed Verified Map Locations for Nashik & Trimbakeshwar Kumbh Mela
  const facilities = [
    {
      name: 'Ram Kund Sacred Ghat (Primary Bathing Area)',
      category: 'GHAT',
      latitude: 19.9975,
      longitude: 73.7898,
      address: 'Panchavati, Nashik, Maharashtra 422003',
      phone: '0253-2575555',
      operatingHours: '24 Hours (Bathing strictly inside barricades)',
      notes: 'Most sacred bathing ghat for Vaishnava Akharas & pilgrims. Special medical post and lifesaver boat crew stationed.',
    },
    {
      name: 'Kushavarta Kund (Trimbakeshwar Sacred Pond)',
      category: 'GHAT',
      latitude: 19.9324,
      longitude: 73.5307,
      address: 'Near Trimbakeshwar Jyotirlinga Temple, Trimbak, Maharashtra 422212',
      phone: '02594-233215',
      operatingHours: '04:00 AM - 10:00 PM',
      notes: 'Primary holy bathing reservoir for Shaiva Akharas and pilgrims. Controlled barricaded entry queues.',
    },
    {
      name: 'Sadhu Gram Encampment & Langar Ground',
      category: 'HELP_DESK',
      latitude: 20.0035,
      longitude: 73.8052,
      address: 'Tapovan, Nashik, Maharashtra 422011',
      phone: '0253-2512345',
      operatingHours: '24/7',
      notes: 'Central Akhara camp, community feast centers (Annakshetra), and large pilgrim assistance shelter.',
    },
    {
      name: 'Central Police Command Post (Ram Kund Sector)',
      category: 'POLICE',
      latitude: 19.9982,
      longitude: 73.7912,
      address: 'Opposite Ganga Godavari Temple, Panchavati, Nashik',
      phone: '112 / 0253-2571234',
      operatingHours: '24/7 Emergency Post',
      notes: 'Armed police assistance, CCTV monitoring booth, and public address lost-person announcement desk.',
    },
    {
      name: 'Trimbakeshwar Police Assistance Center',
      category: 'POLICE',
      latitude: 19.9338,
      longitude: 73.5321,
      address: 'Main Bazaar Road, Near Bus Station, Trimbak',
      phone: '112 / 02594-233133',
      operatingHours: '24/7 Emergency Post',
      notes: 'Dedicated police station with missing child temporary care and security patrol dispatch.',
    },
    {
      name: 'Nashik Civil Hospital Field Medical Camp',
      category: 'HOSPITAL',
      latitude: 19.9928,
      longitude: 73.7819,
      address: 'Old Agra Road, Near Shalimar, Nashik',
      phone: '108 / 0253-2573211',
      operatingHours: '24/7 ICU & Emergency',
      notes: '50-bed emergency hospital with cardiac life support, trauma surgeons, and cold-storage medical supply.',
    },
    {
      name: 'Ram Kund Ghat First Aid & Cardiac Response Post',
      category: 'FIRST_AID',
      latitude: 19.9971,
      longitude: 73.7892,
      address: 'Steps near Lakshman Kund, Panchavati',
      phone: '108',
      operatingHours: '24/7',
      notes: 'Equipped with defibrillators, oxygen cylinders, stretchers, and rapid boat ambulances.',
    },
    {
      name: 'Central Lost & Found Control Bureau',
      category: 'LOST_FOUND',
      latitude: 19.9988,
      longitude: 73.7925,
      address: 'Kumbh Mela Central Administrative Building, Ashok Stambh, Nashik',
      phone: '0253-2578899',
      operatingHours: '08:00 AM - 10:00 PM',
      notes: 'Central depository for recovered wallets, smartphones, ornaments, and identity credentials.',
    },
    {
      name: 'Panchavati RO Drinking Water Station & Kiosks',
      category: 'WATER_POINT',
      latitude: 19.9968,
      longitude: 73.7905,
      address: 'Sita Gumpha Road, Panchavati, Nashik',
      operatingHours: '24/7 Free Potable Water',
      notes: 'Continuous cold purified drinking water station with 20 stainless steel automated dispensing taps.',
    },
    {
      name: 'Central Public Sanitation Complex (Block A)',
      category: 'TOILET',
      latitude: 20.0012,
      longitude: 73.8015,
      address: 'Tapovan Approach Road, Sector 2, Nashik',
      operatingHours: '24/7',
      notes: 'Modern bio-toilets with running water, solar lighting, and continuous maintenance staff.',
    },
    {
      name: 'Nilgiri Baug Satellite Bus Terminal & Parking',
      category: 'PARKING',
      latitude: 20.0156,
      longitude: 73.8214,
      address: 'Aurangabad Road, Nashik',
      operatingHours: '24/7 Shuttle Service to Ghats',
      notes: 'Capacity for 5,000 private vehicles and state transport feeder electric buses directly to Ram Kund.',
    },
  ];

  for (const fac of facilities) {
    const existing = await prisma.locationFacility.findFirst({
      where: { name: fac.name },
    });
    if (!existing) {
      await prisma.locationFacility.create({
        data: {
          ...fac,
          isVerified: true,
        },
      });
    }
  }
  console.log(`✅ Seeded ${facilities.length} Verified Facilities & Ghats in Nashik & Trimbakeshwar`);

  // 11. Seed Official Announcements
  const announcements = [
    {
      title: '🚨 Special Crowd Safety Advisory for Upcoming Shahi Snan',
      content:
        'All visiting pilgrims are requested to follow marked pedestrian one-way color corridors. Wear your KumbhSetu QR wristband or keep your Visitor ID card ready. Do not cross the barricaded deep water markers at Ram Kund.',
      category: 'URGENT',
      priority: 'CRITICAL',
    },
    {
      title: '🚌 Free Electric Feeder Buses Operational from Nilgiri Baug Parking',
      content:
        'Continuous shuttle service is now operational every 5 minutes from satellite parking lots (Nilgiri Baug, Adgaon Naka) directly to Panchavati Drop Gate. Private vehicles are restricted inside Sector 1.',
      category: 'TRAFFIC',
      priority: 'HIGH',
    },
    {
      title: 'ℹ️ Multilingual KumbhSetu Assistance Desks Activated',
      content:
        'Need assistance with Family Super ID registration or looking for separated companions? Visit any of the 12 KumbhSetu Help Desks across Ram Kund, Kushavarta, and Tapovan Sadhu Gram.',
      category: 'GENERAL',
      priority: 'NORMAL',
    },
  ];

  for (const ann of announcements) {
    const existing = await prisma.announcement.findFirst({
      where: { title: ann.title },
    });
    if (!existing) {
      await prisma.announcement.create({
        data: {
          ...ann,
          isPublished: true,
          authorId: superAdmin.id,
        },
      });
    }
  }
  console.log(`✅ Seeded Official Announcements`);

  console.log('🎉 KumbhSetu demonstration database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
