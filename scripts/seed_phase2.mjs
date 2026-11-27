import { PrismaClient, LeadStatus, LeadSource, Priority, DealStage, CallOutcome, FollowUpType, FollowUpStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function seedPhase2() {
  console.log("🌱 Seeding Phase 2: Leads, Contacts, Deals, Calls, and Follow-ups...");

  const rep1 = await prisma.user.findUnique({ where: { email: "rep1@learnerskart.com" } });
  const rep2 = await prisma.user.findUnique({ where: { email: "rep2@learnerskart.com" } });
  const manager = await prisma.user.findUnique({ where: { email: "manager@learnerskart.com" } });
  const pmp = await prisma.course.findUnique({ where: { courseCode: "LK-CRS-PMP" } });
  const csm = await prisma.course.findUnique({ where: { courseCode: "LK-CRS-CSM" } });
  const itil = await prisma.course.findUnique({ where: { courseCode: "LK-CRS-ITIL4" } });
  const lss = await prisma.course.findUnique({ where: { courseCode: "LK-CRS-LSSGB" } });
  const pmpBatch = await prisma.batch.findUnique({ where: { batchCode: "LK-BAT-2026-PMP-DEC" } });

  if (!rep1 || !rep2 || !pmp) {
    console.error("Please run Phase 1 seed first!");
    return;
  }

  // 1. Seed Leads
  const leadsData = [
    {
      code: "LK-LD-2026-0001",
      name: "Rohan Kulkarni",
      email: "rohan.k@infosys.com",
      phone: "+91 98451 99001",
      city: "Bengaluru",
      courseId: pmp.id,
      source: LeadSource.WEBSITE,
      campaign: "Google-PMP-Search",
      status: LeadStatus.INTERESTED,
      priority: Priority.HIGH,
      repId: rep1.id,
      revenue: 16999,
      notes: "10 yrs IT PM experience. Looking for weekend PMP training batch for Dec.",
    },
    {
      code: "LK-LD-2026-0002",
      name: "Sneha Mukherjee",
      email: "sneha.m@wipro.com",
      phone: "+91 98451 99002",
      city: "Hyderabad",
      courseId: csm.id,
      source: LeadSource.LINKEDIN,
      campaign: "LinkedIn-Agile-Webinar",
      status: LeadStatus.COUNSELLING_SCHEDULED,
      priority: Priority.HIGH,
      repId: rep2.id,
      revenue: 18500,
      notes: "Scrum Master aspirant. Needs company invoice in Wipro GSTIN.",
    },
    {
      code: "LK-LD-2026-0003",
      name: "Arjun Nambiar",
      email: "arjun.nambiar@tcs.com",
      phone: "+91 98451 99003",
      city: "Chennai",
      courseId: itil.id,
      source: LeadSource.GOOGLE_ADS,
      campaign: "ITIL4-Foundation-Search",
      status: LeadStatus.FOLLOW_UP,
      priority: Priority.MEDIUM,
      repId: rep1.id,
      revenue: 28000,
      notes: "IT Service Manager. Wants syllabus comparison with ITIL v3.",
    },
    {
      code: "LK-LD-2026-0004",
      name: "Meera Deshmukh",
      email: "meera.d@accenture.com",
      phone: "+91 98451 99004",
      city: "Pune",
      courseId: lss.id,
      source: LeadSource.WHATSAPP,
      campaign: "Direct-WhatsApp-Inquiry",
      status: LeadStatus.NEW,
      priority: Priority.URGENT,
      repId: rep2.id,
      revenue: 14500,
      notes: "Inquired via WhatsApp button on LearnersKart website.",
    },
    {
      code: "LK-LD-2026-0005",
      name: "Karthik Sundaram",
      email: "karthik.s@hcl.com",
      phone: "+91 98451 99005",
      city: "Bengaluru",
      courseId: pmp.id,
      source: LeadSource.REFERRAL,
      campaign: "Alumni-Referral",
      status: LeadStatus.CONTACTED,
      priority: Priority.MEDIUM,
      repId: rep1.id,
      revenue: 16999,
      notes: "Referred by 2025 PMP alumni. Needs discount coupon code.",
    },
  ];

  const createdLeads = [];
  for (const ld of leadsData) {
    const lead = await prisma.lead.upsert({
      where: { leadCode: ld.code },
      update: {},
      create: {
        leadCode: ld.code,
        fullName: ld.name,
        email: ld.email,
        phoneNumber: ld.phone,
        city: ld.city,
        state: "Karnataka",
        country: "India",
        interestedCourseId: ld.courseId,
        leadSource: ld.source,
        campaign: ld.campaign,
        leadStatus: ld.status,
        priority: ld.priority,
        assignedSalesRepId: ld.repId,
        createdById: manager.id,
        expectedRevenue: ld.revenue,
        notes: ld.notes,
        lastContactedDate: new Date(),
        nextFollowUpDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // tomorrow
        consentObtained: true,
        activities: {
          create: [
            {
              actorId: manager.id,
              activityType: "LEAD_CREATED",
              description: `Lead created from source ${ld.source}`,
            },
            {
              actorId: ld.repId,
              activityType: "STATUS_UPDATED",
              description: `Initial contact made. Lead status marked as ${ld.status}`,
            },
          ],
        },
      },
    });
    createdLeads.push(lead);
    console.log(`✓ Lead seeded: ${lead.leadCode} - ${lead.fullName}`);
  }

  // 2. Seed Converted Contact & Pipeline Deals
  const contact1 = await prisma.contact.upsert({
    where: { email: "vikas.patil@mindtree.com" },
    update: {},
    create: {
      contactCode: "LK-CNT-2026-0001",
      fullName: "Vikas Patil",
      email: "vikas.patil@mindtree.com",
      phoneNumber: "+91 98451 88001",
      city: "Bengaluru",
      state: "Karnataka",
      country: "India",
      companyName: "Mindtree / LTIMindtree",
      jobTitle: "Delivery Project Lead",
    },
  });

  const contact2 = await prisma.contact.upsert({
    where: { email: "deepa.menon@oracle.com" },
    update: {},
    create: {
      contactCode: "LK-CNT-2026-0002",
      fullName: "Deepa Menon",
      email: "deepa.menon@oracle.com",
      phoneNumber: "+91 98451 88002",
      city: "Bengaluru",
      state: "Karnataka",
      country: "India",
      companyName: "Oracle India",
      jobTitle: "Senior Scrum Master",
    },
  });

  const contact3 = await prisma.contact.upsert({
    where: { email: "suresh.iyer@cognizant.com" },
    update: {},
    create: {
      contactCode: "LK-CNT-2026-0003",
      fullName: "Suresh Iyer",
      email: "suresh.iyer@cognizant.com",
      phoneNumber: "+91 98451 88003",
      city: "Chennai",
      state: "Tamil Nadu",
      country: "India",
      companyName: "Cognizant Technology Solutions",
      jobTitle: "Operations Director",
    },
  });

  // Deals in various stages
  await prisma.deal.upsert({
    where: { dealCode: "LK-DL-2026-0001" },
    update: {},
    create: {
      dealCode: "LK-DL-2026-0001",
      title: "Vikas Patil - PMP Live Cohort Dec",
      contactId: contact1.id,
      courseId: pmp.id,
      batchId: pmpBatch?.id,
      assignedRepId: rep1.id,
      stage: DealStage.COUNSELLING_DONE,
      dealValue: 16999,
      expectedCloseDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      notes: "Syllabus reviewed. Counselling completed with Dr. Ananya.",
    },
  });

  await prisma.deal.upsert({
    where: { dealCode: "LK-DL-2026-0002" },
    update: {},
    create: {
      dealCode: "LK-DL-2026-0002",
      title: "Deepa Menon - CSM Dec Bootcamp",
      contactId: contact2.id,
      courseId: csm.id,
      assignedRepId: rep2.id,
      stage: DealStage.PAYMENT_PENDING,
      dealValue: 18500,
      expectedCloseDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      notes: "Quote sent with GST breakdown. Waiting for payment approval.",
    },
  });

  await prisma.deal.upsert({
    where: { dealCode: "LK-DL-2026-0003" },
    update: {},
    create: {
      dealCode: "LK-DL-2026-0003",
      title: "Suresh Iyer - ITIL 4 Team Enrollment",
      contactId: contact3.id,
      courseId: itil.id,
      assignedRepId: rep1.id,
      stage: DealStage.QUOTE_SENT,
      dealValue: 56000, // 2 participants
      expectedCloseDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      notes: "Corporate quote for 2 leads sent to Cognizant finance.",
    },
  });

  console.log("✓ Pipeline Deals seeded across stages");

  // 3. Seed Calls Logged
  await prisma.call.create({
    data: {
      leadId: createdLeads[0].id,
      employeeId: rep1.id,
      phoneNumber: createdLeads[0].phoneNumber,
      callDateTime: new Date(),
      durationSeconds: 245,
      outcome: CallOutcome.INTERESTED,
      discussionNotes: "Discussed PMBOK 7th edition coverage and weekend class timings. Learner very interested.",
      nextAction: "Send PMP syllabus PDF and batch invite",
      nextFollowUpDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });

  await prisma.call.create({
    data: {
      leadId: createdLeads[1].id,
      employeeId: rep2.id,
      phoneNumber: createdLeads[1].phoneNumber,
      callDateTime: new Date(Date.now() - 3600000),
      durationSeconds: 180,
      outcome: CallOutcome.CONNECTED,
      discussionNotes: "Explained CSM eligibility and exam format. Scheduled 1-on-1 counselling for tomorrow.",
      nextAction: "Conduct Counselling",
      nextFollowUpDate: new Date(Date.now() + 18 * 60 * 60 * 1000),
    },
  });

  // 4. Seed Follow-ups (Today, Overdue, Upcoming)
  await prisma.followUp.create({
    data: {
      leadId: createdLeads[0].id,
      assignedToId: rep1.id,
      scheduledDate: new Date(), // Today
      title: "Call Rohan regarding Dec weekend batch seat confirmation",
      type: FollowUpType.CALL,
      status: FollowUpStatus.PENDING,
    },
  });

  await prisma.followUp.create({
    data: {
      leadId: createdLeads[2].id,
      assignedToId: rep1.id,
      scheduledDate: new Date(Date.now() - 48 * 60 * 60 * 1000), // Overdue by 2 days
      title: "Overdue: Follow up with Arjun on ITIL 4 brochure",
      type: FollowUpType.CALL,
      status: FollowUpStatus.PENDING,
    },
  });

  await prisma.followUp.create({
    data: {
      leadId: createdLeads[1].id,
      assignedToId: rep2.id,
      scheduledDate: new Date(Date.now() + 36 * 60 * 60 * 1000), // Upcoming in 1.5 days
      title: "Upcoming: Post-counselling follow-up with Sneha for CSM",
      type: FollowUpType.CALL,
      status: FollowUpStatus.PENDING,
    },
  });

  console.log("✅ Phase 2 Seeding completed successfully!");
}

seedPhase2()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
