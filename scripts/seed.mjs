import { PrismaClient, Role, TrainingMode, BatchStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting LearnersKart CRM Database Seeding...");

  // 1. Seed Users & Employee Profiles
  const passwordAdmin = await bcrypt.hash("Admin@123", 10);
  const passwordManager = await bcrypt.hash("Manager@123", 10);
  const passwordRep = await bcrypt.hash("Rep@123", 10);
  const passwordGeneric = await bcrypt.hash("LK@123456", 10);

  const usersData = [
    {
      name: "Shantayya",
      email: "admin@learnerskart.com",
      passwordHash: passwordAdmin,
      role: Role.SUPER_ADMIN,
      phone: "+91 98445 91589",
      empCode: "LK-EMP-001",
      dept: "Management",
      desig: "CRM & Operations Director",
      targetRev: 5000000,
      targetEnr: 100,
    },
    {
      name: "Shantayya",
      email: "manager@learnerskart.com",
      passwordHash: passwordManager,
      role: Role.SALES_MANAGER,
      phone: "+91 98445 91589",
      empCode: "LK-EMP-002",
      dept: "Sales",
      desig: "Sales Lead & Growth Manager",
      targetRev: 2500000,
      targetEnr: 50,
    },
    {
      name: "Sales Representative 1",
      email: "rep1@learnerskart.com",
      passwordHash: passwordRep,
      role: Role.SALES_REPRESENTATIVE,
      phone: "+91 98445 91589",
      empCode: "LK-EMP-003",
      dept: "Sales",
      desig: "Senior EdTech Sales Consultant",
      targetRev: 1200000,
      targetEnr: 25,
    },
    {
      name: "Sales Representative 2",
      email: "rep2@learnerskart.com",
      passwordHash: passwordRep,
      role: Role.SALES_REPRESENTATIVE,
      phone: "+1 (617) 271-8477",
      empCode: "LK-EMP-004",
      dept: "Sales",
      desig: "Inside Sales Specialist",
      targetRev: 1000000,
      targetEnr: 20,
    },
    {
      name: "Academic Counsellor",
      email: "counsellor@learnerskart.com",
      passwordHash: passwordGeneric,
      role: Role.COUNSELLOR,
      phone: "+91 98445 91589",
      empCode: "LK-EMP-005",
      dept: "Counselling",
      desig: "Lead Academic Counsellor",
      targetRev: 0,
      targetEnr: 0,
    },
    {
      name: "Technical Trainer",
      email: "trainer@learnerskart.com",
      passwordHash: passwordGeneric,
      role: Role.TRAINER,
      phone: "+91 98445 91589",
      empCode: "LK-EMP-006",
      dept: "Academics",
      desig: "Principal Enterprise Trainer",
      targetRev: 0,
      targetEnr: 0,
    },
    {
      name: "Finance & Accounts Officer",
      email: "accounts@learnerskart.com",
      passwordHash: passwordGeneric,
      role: Role.ACCOUNTS,
      phone: "+91 98445 91589",
      empCode: "LK-EMP-007",
      dept: "Finance",
      desig: "Billing & Accounts Officer",
      targetRev: 0,
      targetEnr: 0,
    },
  ];

  const createdUsers = {};
  for (const u of usersData) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {
        name: u.name,
        role: u.role,
        passwordHash: u.passwordHash,
        phone: u.phone,
      },
      create: {
        name: u.name,
        email: u.email,
        passwordHash: u.passwordHash,
        role: u.role,
        phone: u.phone,
        employeeProfile: {
          create: {
            employeeCode: u.empCode,
            department: u.dept,
            designation: u.desig,
            targetMonthlyRevenue: u.targetRev,
            targetMonthlyEnrolments: u.targetEnr,
          },
        },
      },
    });
    createdUsers[u.email] = user;
    console.log(`✓ User seeded: ${u.email} (${u.role})`);
  }

  // 2. Seed Courses
  const coursesData = [
    {
      courseCode: "LK-CRS-PMP",
      name: "PMP® Certification Exam Prep",
      category: "Project Management",
      certificationProvider: "PMI",
      description: "Comprehensive 35 Contact Hours PMP Exam Preparation bootcamp aligned with PMBOK Guide 7th Edition and Process Groups Practice Guide.",
      curriculumSummary: "1. People Domain (42%)\n2. Process Domain (50%)\n3. Business Environment (8%)\n4. Mock Exams & PM Simulator",
      durationHours: 35,
      trainingMode: TrainingMode.LIVE_ONLINE,
      basePrice: 16999,
      discountAmount: 2000,
      pdusAwarded: 35,
      courseUrl: "https://www.learnerskart.com/courses/pmp-certification",
    },
    {
      courseCode: "LK-CRS-CAPM",
      name: "CAPM® Certification Training",
      category: "Project Management",
      certificationProvider: "PMI",
      description: "Entry-level certification for project managers and students looking to break into enterprise project management.",
      curriculumSummary: "Fundamentals of Project Management, Predictive Methodologies, Adaptive/Agile Methodologies, Business Analysis.",
      durationHours: 23,
      trainingMode: TrainingMode.LIVE_ONLINE,
      basePrice: 12999,
      discountAmount: 1500,
      pdusAwarded: 23,
      courseUrl: "https://www.learnerskart.com/courses/capm-training",
    },
    {
      courseCode: "LK-CRS-CSM",
      name: "CSM® - Certified ScrumMaster",
      category: "Agile and Scrum",
      certificationProvider: "Scrum Alliance",
      description: "Learn the Scrum framework, sprint planning, daily standups, sprint reviews, and lead high-performing agile engineering teams.",
      curriculumSummary: "Scrum Theory, Scrum Roles, Scrum Events, Scrum Artifacts, Coaching & Servant Leadership.",
      durationHours: 16,
      trainingMode: TrainingMode.LIVE_ONLINE,
      basePrice: 18500,
      discountAmount: 1000,
      pdusAwarded: 16,
      courseUrl: "https://www.learnerskart.com/courses/csm-scrum-master",
    },
    {
      courseCode: "LK-CRS-ITIL4",
      name: "ITIL® 4 Foundation",
      category: "IT and Technology",
      certificationProvider: "Axelos",
      description: "Master modern IT service management (ITSM) principles, the Four Dimensions model, Service Value System (SVS), and Guiding Principles.",
      curriculumSummary: "ITSM concepts, Service Value Chain, 34 ITIL Management Practices, Exam Prep.",
      durationHours: 16,
      trainingMode: TrainingMode.LIVE_ONLINE,
      basePrice: 28000,
      discountAmount: 3000,
      pdusAwarded: 16,
      courseUrl: "https://www.learnerskart.com/courses/itil-4-foundation",
    },
    {
      courseCode: "LK-CRS-LSSGB",
      name: "Lean Six Sigma Green Belt (LSSGB)",
      category: "Quality Management",
      certificationProvider: "LearnersKart",
      description: "Learn DMAIC methodology (Define, Measure, Analyze, Improve, Control) and statistical tools to drive business process excellence.",
      curriculumSummary: "Lean Principles, Process Capability, Hypothesis Testing, Control Charts, Minitab walkthrough.",
      durationHours: 30,
      trainingMode: TrainingMode.LIVE_ONLINE,
      basePrice: 14500,
      discountAmount: 2000,
      pdusAwarded: 30,
      courseUrl: "https://www.learnerskart.com/courses/lean-six-sigma-green-belt",
    },
  ];

  const createdCourses = {};
  for (const c of coursesData) {
    const course = await prisma.course.upsert({
      where: { courseCode: c.courseCode },
      update: c,
      create: c,
    });
    createdCourses[c.courseCode] = course;
    console.log(`✓ Course seeded: ${c.courseCode} - ${c.name}`);
  }

  // 3. Seed Initial Batches
  const trainer = createdUsers["trainer@learnerskart.com"];
  const pmpCourse = createdCourses["LK-CRS-PMP"];
  const csmCourse = createdCourses["LK-CRS-CSM"];

  if (pmpCourse && trainer) {
    await prisma.batch.upsert({
      where: { batchCode: "LK-BAT-2026-PMP-DEC" },
      update: {},
      create: {
        batchCode: "LK-BAT-2026-PMP-DEC",
        name: "PMP Weekend Live Cohort - Dec 2026",
        courseId: pmpCourse.id,
        trainerId: trainer.id,
        startDate: new Date("2026-12-05T04:30:00Z"),
        endDate: new Date("2026-12-27T12:30:00Z"),
        scheduleDetails: "Sat & Sun 10:00 AM - 02:30 PM IST (4 Weekends)",
        trainingMode: TrainingMode.LIVE_ONLINE,
        seatCapacity: 25,
        seatsFilled: 12,
        status: BatchStatus.UPCOMING,
        meetingLink: "https://meet.google.com/pmp-lk-cohort",
      },
    });
    console.log(`✓ Batch seeded: PMP Weekend Live Cohort`);
  }

  if (csmCourse && trainer) {
    await prisma.batch.upsert({
      where: { batchCode: "LK-BAT-2026-CSM-DEC" },
      update: {},
      create: {
        batchCode: "LK-BAT-2026-CSM-DEC",
        name: "CSM Certified Scrum Master - Dec 2026",
        courseId: csmCourse.id,
        trainerId: trainer.id,
        startDate: new Date("2026-12-12T03:30:00Z"),
        endDate: new Date("2026-12-13T12:30:00Z"),
        scheduleDetails: "Sat & Sun 09:00 AM - 06:00 PM IST (2 Days Bootcamp)",
        trainingMode: TrainingMode.LIVE_ONLINE,
        seatCapacity: 20,
        seatsFilled: 8,
        status: BatchStatus.UPCOMING,
        meetingLink: "https://meet.google.com/csm-lk-bootcamp",
      },
    });
    console.log(`✓ Batch seeded: CSM Weekend Bootcamp`);
  }

  // 4. Seed System Settings
  await prisma.systemSetting.upsert({
    where: { key: "APP_NAME" },
    update: { value: "LearnersKart Enterprise CRM" },
    create: {
      key: "APP_NAME",
      value: "LearnersKart Enterprise CRM",
      description: "Application Title",
    },
  });

  await prisma.systemSetting.upsert({
    where: { key: "GST_COMPANY_STATE" },
    update: { value: "Karnataka" },
    create: {
      key: "GST_COMPANY_STATE",
      value: "Karnataka",
      description: "State for intra-state CGST+SGST vs inter-state IGST calculation",
    },
  });

  console.log("✅ Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
