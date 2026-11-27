// scripts/seed_full_ecosystem.mjs
import { PrismaClient, Role, LeadStatus, LeadSource, Priority, DealStage, LearnerStatus, PaymentStatus, PaymentMethod, GstType, CertificateType, CertificateStatus, CertificateEligibility, FollowUpStatus, FollowUpType, CallOutcome, ActivityType } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Full LearnersKart CRM Ecosystem Data...");

  const admin = await prisma.user.findFirst({ where: { role: Role.SUPER_ADMIN } });
  const rep1 = await prisma.user.findFirst({ where: { email: "rep1@learnerskart.com" } }) || admin;
  const rep2 = await prisma.user.findFirst({ where: { email: "rep2@learnerskart.com" } }) || admin;
  const courses = await prisma.course.findMany();
  const batches = await prisma.batch.findMany();

  if (courses.length === 0 || batches.length === 0) {
    console.error("Courses or batches missing. Run scripts/seed.mjs first.");
    return;
  }

  const pmpCourse = courses.find((c) => c.code === "PMP") || courses[0];
  const csmCourse = courses.find((c) => c.code === "CSM") || courses[1] || courses[0];
  const itilCourse = courses.find((c) => c.code === "ITIL4") || courses[2] || courses[0];
  const capmCourse = courses.find((c) => c.code === "CAPM") || courses[3] || courses[0];

  const pmpBatch = batches.find((b) => b.courseId === pmpCourse.id) || batches[0];
  const csmBatch = batches.find((b) => b.courseId === csmCourse.id) || batches[1] || batches[0];

  // 1. Seed Website Analytics Events
  console.log("Ingesting privacy-conscious Website Events...");
  const pages = [
    { url: "https://www.learnerskart.com/", title: "Home | Professional Certifications", ref: "https://www.google.com" },
    { url: "https://www.learnerskart.com/courses/pmp", title: "PMP Certification Training", ref: "https://www.google.com" },
    { url: "https://www.learnerskart.com/courses/csm", title: "Certified ScrumMaster (CSM)", ref: "https://www.linkedin.com" },
    { url: "https://www.learnerskart.com/courses/itil4", title: "ITIL 4 Foundation", ref: "Direct" },
    { url: "https://www.learnerskart.com/contact", title: "Contact Us & Free Counselling", ref: "https://www.google.com" },
  ];
  const cities = ["Bengaluru", "Hyderabad", "Mumbai", "Pune", "Delhi NCR", "Chennai"];

  for (let i = 0; i < 45; i++) {
    const p = pages[i % pages.length];
    await prisma.websiteEvent.create({
      data: {
        anonymousSessionId: `sess_lk_${1000 + i}`,
        eventName: i % 5 === 0 ? "course_brochure_download" : "page_view",
        pageUrl: p.url,
        pageTitle: p.title,
        referrer: p.ref,
        utmSource: i % 2 === 0 ? "google_ads" : "linkedin",
        utmMedium: "cpc",
        utmCampaign: "pmp_q1_2026",
        deviceCategory: i % 3 === 0 ? "mobile" : "desktop",
        city: cities[i % cities.length],
        country: "India",
        ipHash: `hash_ip_${1000 + i}`,
      },
    });
  }

  // 2. Create Contacts, Learners & Enrolments
  console.log("Creating Verified Learners & Cohort Enrolments...");
  const learnersData = [
    {
      fullName: "Vikramaditya Sengupta",
      email: "vikram.sengupta@infosys.com",
      phone: "+91 98450 12345",
      city: "Bengaluru",
      state: "Karnataka",
      company: "Infosys Ltd",
      jobTitle: "Senior Project Manager",
      course: pmpCourse,
      batch: pmpBatch,
      counsellor: rep1,
      rep: rep1,
      progress: 100,
      attendance: 95,
      mockScore: 84.5,
      fee: 28999,
      paid: 28999,
      paymentStatus: PaymentStatus.PAID,
      gstType: GstType.CGST_SGST,
      learnerStatus: LearnerStatus.COMPLETED,
      certEligible: CertificateEligibility.ELIGIBLE,
      certType: CertificateType.LEARNERSKART_COMPLETION,
      certStatus: CertificateStatus.ISSUED,
    },
    {
      fullName: "Sneha Harishchandra",
      email: "sneha.h@wipro.com",
      phone: "+91 99801 87654",
      city: "Hyderabad",
      state: "Telangana",
      company: "Wipro Technologies",
      jobTitle: "Scrum Master",
      course: csmCourse,
      batch: csmBatch,
      counsellor: rep2,
      rep: rep2,
      progress: 65,
      attendance: 88,
      mockScore: 78.0,
      fee: 24999,
      paid: 15000,
      paymentStatus: PaymentStatus.PARTIALLY_PAID,
      gstType: GstType.IGST,
      learnerStatus: LearnerStatus.IN_PROGRESS,
      certEligible: CertificateEligibility.NOT_ELIGIBLE,
      certType: CertificateType.EXTERNAL_CERTIFICATION,
      certStatus: CertificateStatus.PROCESSING,
    },
    {
      fullName: "Deepak Narayanan",
      email: "deepak.n@tcs.com",
      phone: "+91 97402 55667",
      city: "Chennai",
      state: "Tamil Nadu",
      company: "Tata Consultancy Services",
      jobTitle: "IT Service Delivery Lead",
      course: itilCourse,
      batch: null,
      counsellor: rep1,
      rep: rep1,
      progress: 100,
      attendance: 100,
      mockScore: 92.0,
      fee: 19999,
      paid: 19999,
      paymentStatus: PaymentStatus.PAID,
      gstType: GstType.IGST,
      learnerStatus: LearnerStatus.COMPLETED,
      certEligible: CertificateEligibility.ELIGIBLE,
      certType: CertificateType.LEARNERSKART_COMPLETION,
      certStatus: CertificateStatus.ISSUED,
    },
    {
      fullName: "Ananya Iyer",
      email: "ananya.iyer@accenture.com",
      phone: "+91 98123 44556",
      city: "Bengaluru",
      state: "Karnataka",
      company: "Accenture",
      jobTitle: "Associate Manager",
      course: capmCourse,
      batch: null,
      counsellor: rep2,
      rep: rep2,
      progress: 25,
      attendance: 50,
      mockScore: null,
      fee: 18500,
      paid: 10000,
      paymentStatus: PaymentStatus.PARTIALLY_PAID,
      gstType: GstType.CGST_SGST,
      learnerStatus: LearnerStatus.IN_PROGRESS,
      certEligible: CertificateEligibility.NOT_ELIGIBLE,
      certType: CertificateType.EXTERNAL_CERTIFICATION,
      certStatus: CertificateStatus.ELIGIBLE,
    },
  ];

  let invoiceIdx = 101;
  for (const ld of learnersData) {
    // 1. Create Contact
    const contact = await prisma.contact.upsert({
      where: { email: ld.email },
      update: {},
      create: {
        contactCode: `LK-CNT-2026-${invoiceIdx}`,
        fullName: ld.fullName,
        email: ld.email,
        phoneNumber: ld.phone,
        city: ld.city,
        state: ld.state,
        country: "India",
        companyName: ld.company,
        jobTitle: ld.jobTitle,
      },
    });

    // 2. Create Learner
    const learner = await prisma.learner.upsert({
      where: { email: ld.email },
      update: {},
      create: {
        learnerCode: `LK-LRN-2026-${invoiceIdx}`,
        fullName: ld.fullName,
        email: ld.email,
        phoneNumber: ld.phone,
        city: ld.city,
        state: ld.state,
        contact: { connect: { id: contact.id } },
        assignedCounsellor: ld.counsellor ? { connect: { id: ld.counsellor.id } } : undefined,
      },
    });

    // 3. Create Enrolment
    const enrolment = await prisma.enrolment.upsert({
      where: { enrolmentCode: `LK-ENR-2026-${invoiceIdx}` },
      update: {},
      create: {
        enrolmentCode: `LK-ENR-2026-${invoiceIdx}`,
        learnerId: learner.id,
        courseId: ld.course.id,
        batchId: ld.batch?.id || null,
        learningStatus: ld.learnerStatus,
        progressPercentage: ld.progress,
        attendancePercentage: ld.attendance,
        mockExamScore: ld.mockScore,
        certificateEligibility: ld.certEligible,
        completionDate: ld.progress === 100 ? new Date() : null,
      },
    });

    // Increment batch seat count if enrolled
    if (ld.batch) {
      await prisma.batch.update({
        where: { id: ld.batch.id },
        data: { seatsFilled: { increment: 1 } },
      });
    }

    // 4. Create Payment & GST Invoice
    const fee = ld.fee;
    const paid = ld.paid;
    const balance = fee - paid;
    // Calculate 18% inclusive GST
    const baseTaxable = Number((fee / 1.18).toFixed(2));
    const totalGst = Number((fee - baseTaxable).toFixed(2));
    const isIntraState = ld.state === "Karnataka";

    await prisma.payment.upsert({
      where: { invoiceNumber: `LK-INV-2026-${invoiceIdx}` },
      update: {},
      create: {
        paymentCode: `LK-PAY-2026-${invoiceIdx}`,
        invoiceNumber: `LK-INV-2026-${invoiceIdx}`,
        learnerId: learner.id,
        enrolmentId: enrolment.id,
        totalCourseFee: fee,
        discountAmount: 0.0,
        taxableAmount: baseTaxable,
        gstType: isIntraState ? GstType.CGST_SGST : GstType.IGST,
        cgstRate: isIntraState ? 9.0 : 0.0,
        cgstAmount: isIntraState ? Number((totalGst / 2).toFixed(2)) : 0.0,
        sgstRate: isIntraState ? 9.0 : 0.0,
        sgstAmount: isIntraState ? Number((totalGst / 2).toFixed(2)) : 0.0,
        igstRate: isIntraState ? 0.0 : 18.0,
        igstAmount: isIntraState ? 0.0 : totalGst,
        totalAmountPayable: fee,
        amountPaid: paid,
        balanceRemaining: balance,
        paymentDate: new Date(),
        paymentMethod: PaymentMethod.RAZORPAY,
        paymentStatus: ld.paymentStatus,
        transactionReference: `pay_rzp_${invoiceIdx}9981`,
        billingName: ld.fullName,
        billingEmail: ld.email,
        billingPhone: ld.phone,
        billingState: ld.state,
        recordedById: ld.rep?.id || admin?.id,
      },
    });

    // 5. Create Certificate if applicable
    if (ld.certStatus === CertificateStatus.ISSUED) {
      await prisma.certificate.upsert({
        where: { certificateNumber: `LK-CERT-2026-${invoiceIdx}` },
        update: {},
        create: {
          certificateCode: `LK-CRT-2026-${invoiceIdx}`,
          certificateNumber: `LK-CERT-2026-${invoiceIdx}`,
          learnerId: learner.id,
          courseId: ld.course.id,
          enrolmentId: enrolment.id,
          certificateType: ld.certType,
          certificateName: `${ld.course.name} - Certificate of Completion`,
          completionDate: new Date(),
          certificateStatus: CertificateStatus.ISSUED,
          issuingOrganization: "LearnersKart Technologies",
          issueDate: new Date(),
          expiryDate: new Date(new Date().setFullYear(new Date().getFullYear() + 3)),
          verifiedById: admin?.id || rep1?.id,
          verificationUrl: `http://localhost:3000/api/certificates/verify/LK-VRF-${invoiceIdx}`,
          verificationNotes: "All 35 PDUs completed and verified via LMS attendance records.",
        },
      });
    }

    invoiceIdx++;
  }

  console.log("Full LearnersKart ecosystem seeded successfully!");
}

main()
  .catch((e) => {
    console.error("Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
