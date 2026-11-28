import { execSync } from "child_process";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const neonUrl = "postgresql://neondb_owner:npg_viy2ae7PrHKN@ep-empty-tree-bisn2fmb-pooler.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=require";

console.log("=== Step 1: Pushing Prisma Schema to Neon Database ===");
process.env.DATABASE_URL = neonUrl;

try {
  execSync(`npx prisma db push --skip-generate`, {
    env: { ...process.env, DATABASE_URL: neonUrl },
    stdio: "inherit",
  });
  console.log("Schema push completed successfully!");
} catch (e) {
  console.error("Schema push error:", e);
  process.exit(1);
}

console.log("=== Step 2: Seeding 7 Staff Accounts & Official Courses ===");
const prisma = new PrismaClient({
  datasources: { db: { url: neonUrl } },
});

async function seed() {
  const adminPass = await bcrypt.hash("Admin@123", 10);
  const managerPass = await bcrypt.hash("Manager@123", 10);
  const repPass = await bcrypt.hash("Rep@123", 10);
  const staffPass = await bcrypt.hash("LK@123456", 10);

  // 1. Staff users
  const staffData = [
    {
      name: "Shantayya",
      email: "admin@learnerskart.com",
      passwordHash: adminPass,
      role: "SUPER_ADMIN",
      phone: "+91 98445 91589",
      code: "LK-EMP-001",
      dept: "Management",
      desig: "Chief Executive Officer & Admin",
    },
    {
      name: "Shantayya",
      email: "manager@learnerskart.com",
      passwordHash: managerPass,
      role: "SALES_MANAGER",
      phone: "+91 98445 91589",
      code: "LK-EMP-002",
      dept: "Sales & Marketing",
      desig: "Head of Admissions & Sales",
    },
    {
      name: "Sales Representative 1",
      email: "rep1@learnerskart.com",
      passwordHash: repPass,
      role: "SALES_REPRESENTATIVE",
      phone: "+91 98445 91589",
      code: "LK-EMP-003",
      dept: "Sales",
      desig: "Senior Educational Consultant",
    },
    {
      name: "Sales Representative 2",
      email: "rep2@learnerskart.com",
      passwordHash: repPass,
      role: "SALES_REPRESENTATIVE",
      phone: "+1 (617) 271-8477",
      code: "LK-EMP-004",
      dept: "International Admissions (USA)",
      desig: "Senior International Admissions Manager",
    },
    {
      name: "Academic Counsellor",
      email: "counsellor@learnerskart.com",
      passwordHash: staffPass,
      role: "COUNSELLOR",
      phone: "+91 98445 91589",
      code: "LK-EMP-005",
      dept: "Academic Operations",
      desig: "Chief Academic Counsellor",
    },
    {
      name: "Technical Trainer",
      email: "trainer@learnerskart.com",
      passwordHash: staffPass,
      role: "TRAINER",
      phone: "+91 98445 91589",
      code: "LK-EMP-006",
      dept: "Training & Delivery",
      desig: "Principal Enterprise Coach",
    },
    {
      name: "Finance & Accounts Officer",
      email: "accounts@learnerskart.com",
      passwordHash: staffPass,
      role: "ACCOUNTS",
      phone: "+91 98445 91589",
      code: "LK-EMP-007",
      dept: "Finance",
      desig: "Head of Accounts & GST Taxation",
    },
  ];

  for (const s of staffData) {
    const user = await prisma.user.upsert({
      where: { email: s.email },
      update: {
        name: s.name,
        phone: s.phone,
        passwordHash: s.passwordHash,
        role: s.role,
        isActive: true,
      },
      create: {
        name: s.name,
        email: s.email,
        phone: s.phone,
        passwordHash: s.passwordHash,
        role: s.role,
        isActive: true,
      },
    });

    await prisma.employeeProfile.upsert({
      where: { userId: user.id },
      update: {
        department: s.dept,
        designation: s.desig,
      },
      create: {
        userId: user.id,
        employeeCode: s.code,
        department: s.dept,
        designation: s.desig,
        joiningDate: new Date(),
      },
    });
    console.log(`✓ User initialized: ${s.name} (${s.email})`);
  }

  // 2. Official Course Catalog
  const coursesData = [
    {
      courseCode: "LK-CRS-PMP",
      name: "PMP® - Project Management Professional",
      category: "Project Management",
      certificationProvider: "PMI (Project Management Institute)",
      description: "Globally recognized gold-standard certification in project leadership, agile practices, and strategic business environments.",
      durationHours: 35,
      trainingMode: "LIVE_ONLINE",
      basePrice: 35000,
      discountAmount: 5000,
      pdusAwarded: 35,
    },
    {
      courseCode: "LK-CRS-PMI-ACP",
      name: "PMI-ACP® - Agile Certified Practitioner",
      category: "Agile & Scrum",
      certificationProvider: "PMI (Project Management Institute)",
      description: "Comprehensive agile training covering Scrum, Kanban, Lean, extreme programming (XP), and test-driven development (TDD).",
      durationHours: 28,
      trainingMode: "LIVE_ONLINE",
      basePrice: 28000,
      discountAmount: 3000,
      pdusAwarded: 28,
    },
    {
      courseCode: "LK-CRS-CSM",
      name: "CSM® - Certified ScrumMaster",
      category: "Agile & Scrum",
      certificationProvider: "Scrum Alliance",
      description: "Interactive live certification with hands-on Scrum ceremonies, sprint planning, backlog refinement, and servant leadership.",
      durationHours: 16,
      trainingMode: "LIVE_ONLINE",
      basePrice: 24000,
      discountAmount: 2000,
      pdusAwarded: 16,
    },
    {
      courseCode: "LK-CRS-ITIL4",
      name: "ITIL® 4 Foundation",
      category: "IT & Technology",
      certificationProvider: "Axelos / PeopleCert",
      description: "Modern IT Service Management framework guiding digital transformation, service value system (SVS), and DevOps alignment.",
      durationHours: 24,
      trainingMode: "LIVE_ONLINE",
      basePrice: 32000,
      discountAmount: 4000,
      pdusAwarded: 24,
    },
    {
      courseCode: "LK-CRS-LSSGB",
      name: "Lean Six Sigma Green Belt (LSSGB)",
      category: "Quality Management",
      certificationProvider: "IASSC / TUV",
      description: "Data-driven process optimization, DMAIC methodology, root-cause analysis, and statistical quality control.",
      durationHours: 35,
      trainingMode: "LIVE_ONLINE",
      basePrice: 30000,
      discountAmount: 3500,
      pdusAwarded: 35,
    },
  ];

  for (const c of coursesData) {
    await prisma.course.upsert({
      where: { courseCode: c.courseCode },
      update: c,
      create: c,
    });
    console.log(`✓ Course initialized: ${c.name}`);
  }

  // 3. Batches
  const pmp = await prisma.course.findUnique({ where: { courseCode: "LK-CRS-PMP" } });
  const trainer = await prisma.user.findFirst({ where: { role: "TRAINER" } });

  if (pmp && trainer) {
    const nextMonth = new Date();
    nextMonth.setDate(nextMonth.getDate() + 14);
    const endMonth = new Date(nextMonth);
    endMonth.setDate(endMonth.getDate() + 14);

    await prisma.batch.upsert({
      where: { batchCode: "LK-BAT-2026-PMP-01" },
      update: { seatsFilled: 0 },
      create: {
        batchCode: "LK-BAT-2026-PMP-01",
        name: "PMP Weekend Elite Cohort - Dec 2026",
        courseId: pmp.id,
        trainerId: trainer.id,
        startDate: nextMonth,
        endDate: endMonth,
        scheduleDetails: "Saturdays & Sundays | 9:00 AM - 2:00 PM IST",
        trainingMode: "LIVE_ONLINE",
        seatCapacity: 25,
        seatsFilled: 0,
        status: "UPCOMING",
      },
    });
    console.log(`✓ Batch initialized: PMP Weekend Elite Cohort`);
  }

  const counts = {
    users: await prisma.user.count(),
    courses: await prisma.course.count(),
    batches: await prisma.batch.count(),
    leads: await prisma.lead.count(),
    learners: await prisma.learner.count(),
  };

  console.log("=== NEON CLOUD DATABASE READY! ===");
  console.log(JSON.stringify(counts, null, 2));
}

seed()
  .catch((e) => console.error("Seed error:", e))
  .finally(() => prisma.$disconnect());
