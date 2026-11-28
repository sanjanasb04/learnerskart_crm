import { execSync } from "child_process";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const newNeonUrl = "postgresql://neondb_owner:npg_LK7bV0Unmvxq@ep-empty-tree-bisn2fmb-pooler.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=require";

async function main() {
  console.log("=== Step 1: Pushing Prisma Schema to Neon with NEW password ===");
  try {
    execSync(`npx prisma db push --skip-generate`, {
      env: { ...process.env, DATABASE_URL: newNeonUrl },
      stdio: "inherit",
    });
    console.log("✓ Schema push to Neon successful!");
  } catch (err) {
    console.error("Schema push error:", err);
    process.exit(1);
  }

  console.log("=== Step 2: Seeding Admin, Sales Rep, Courses, and 1 Test Lead ===");
  const prisma = new PrismaClient({
    datasources: { db: { url: newNeonUrl } },
  });

  const adminPass = await bcrypt.hash("Admin@123", 10);
  const repPass = await bcrypt.hash("Rep@123", 10);

  // 1. Admin
  const admin = await prisma.user.upsert({
    where: { email: "admin@learnerskart.com" },
    update: {
      name: "Admin",
      role: "SUPER_ADMIN",
      passwordHash: adminPass,
      phone: "+91 98445 91589",
      isActive: true,
    },
    create: {
      name: "Admin",
      email: "admin@learnerskart.com",
      role: "SUPER_ADMIN",
      passwordHash: adminPass,
      phone: "+91 98445 91589",
      isActive: true,
    },
  });

  await prisma.employeeProfile.upsert({
    where: { userId: admin.id },
    update: { department: "Management", designation: "Administrator" },
    create: {
      userId: admin.id,
      employeeCode: "LK-ADM-001",
      department: "Management",
      designation: "Administrator",
    },
  });
  console.log("✓ Admin user created:", admin.name, admin.email);

  // 2. Sales Rep
  const rep = await prisma.user.upsert({
    where: { email: "rep@learnerskart.com" },
    update: {
      name: "Sales Representative",
      role: "SALES_REPRESENTATIVE",
      passwordHash: repPass,
      phone: "+91 98445 91589",
      isActive: true,
    },
    create: {
      name: "Sales Representative",
      email: "rep@learnerskart.com",
      role: "SALES_REPRESENTATIVE",
      passwordHash: repPass,
      phone: "+91 98445 91589",
      isActive: true,
    },
  });

  await prisma.employeeProfile.upsert({
    where: { userId: rep.id },
    update: { department: "Sales", designation: "Sales Executive" },
    create: {
      userId: rep.id,
      employeeCode: "LK-REP-001",
      department: "Sales",
      designation: "Sales Executive",
    },
  });
  console.log("✓ Sales Rep created:", rep.name, rep.email);

  // 3. Courses
  const pmp = await prisma.course.upsert({
    where: { courseCode: "LK-CRS-PMP" },
    update: {},
    create: {
      courseCode: "LK-CRS-PMP",
      name: "PMP® - Project Management Professional",
      category: "Project Management",
      certificationProvider: "PMI (Project Management Institute)",
      description: "Globally recognized gold-standard certification in project leadership.",
      durationHours: 35,
      trainingMode: "LIVE_ONLINE",
      basePrice: 35000,
      discountAmount: 5000,
      pdusAwarded: 35,
    },
  });

  await prisma.course.upsert({
    where: { courseCode: "LK-CRS-CSM" },
    update: {},
    create: {
      courseCode: "LK-CRS-CSM",
      name: "CSM® - Certified ScrumMaster",
      category: "Agile & Scrum",
      certificationProvider: "Scrum Alliance",
      description: "Hands-on Scrum ceremonies, sprint planning, and servant leadership.",
      durationHours: 16,
      trainingMode: "LIVE_ONLINE",
      basePrice: 24000,
      discountAmount: 2000,
      pdusAwarded: 16,
    },
  });
  console.log("✓ Courses created.");

  // 4. Create 1 Test Lead so the user can immediately see a real lead on the screen
  const lead = await prisma.lead.upsert({
    where: { leadCode: "LK-LD-2026-0001" },
    update: {},
    create: {
      leadCode: "LK-LD-2026-0001",
      fullName: "Kavya Ramesh",
      email: "kavya.ramesh@testlearner.in",
      phoneNumber: "+91 98445 91589",
      city: "Bengaluru",
      state: "Karnataka",
      country: "India",
      interestedCourseId: pmp.id,
      leadSource: "WEBSITE",
      assignedSalesRepId: rep.id,
      leadStatus: "NEW",
      priority: "HIGH",
      notes: "Downloaded PMP syllabus from website test",
      landingPageUrl: "https://www.learnerskart.com/courses/pmp",
      nextFollowUpDate: new Date(Date.now() + 2 * 60 * 60 * 1000),
    },
  });

  await prisma.leadActivity.create({
    data: {
      leadId: lead.id,
      activityType: "LEAD_CREATED",
      description: "Lead created from website syllabus download enquiry",
    },
  });
  console.log("✓ Sample Lead created:", lead.leadCode, lead.fullName);

  const counts = {
    users: await prisma.user.count(),
    courses: await prisma.course.count(),
    leads: await prisma.lead.count(),
  };
  console.log("=== NEON CLOUD DATABASE VERIFIED! ===", counts);

  await prisma.$disconnect();
}

main().catch(console.error);
