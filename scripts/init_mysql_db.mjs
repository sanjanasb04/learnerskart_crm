import { execSync } from "child_process";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

async function main() {
  console.log("=== Hostinger MySQL Auto-Initializer ===");
  const dbUrl = process.env.DATABASE_URL;

  if (!dbUrl || dbUrl.includes("localhost:5433")) {
    console.log("No valid production DATABASE_URL detected during build. Skipping auto-push.");
    return;
  }

  console.log("Found DATABASE_URL. Syncing schema to MySQL...");
  try {
    execSync("npx prisma db push --accept-data-loss", {
      stdio: "inherit",
      env: process.env,
    });
    console.log("✓ Schema pushed to MySQL database successfully!");
  } catch (err) {
    console.warn("Notice: Prisma db push failed (may run at runtime):", err.message);
    return;
  }

  console.log("Seeding Admin, Sales Rep, and Courses...");
  const prisma = new PrismaClient();

  try {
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

    // 2. Sales Rep A
    const rep = await prisma.user.upsert({
      where: { email: "arep@learnerskart.com" },
      update: {
        name: "Sales Representative",
        role: "SALES_REPRESENTATIVE",
        passwordHash: repPass,
        phone: "+91 98445 91589",
        isActive: true,
      },
      create: {
        name: "Sales Representative",
        email: "arep@learnerskart.com",
        role: "SALES_REPRESENTATIVE",
        passwordHash: repPass,
        phone: "+91 98445 91589",
        isActive: true,
      },
    });

    await prisma.employeeProfile.upsert({
      where: { userId: rep.id },
      update: { department: "Sales", designation: "Sales Rep A" },
      create: {
        userId: rep.id,
        employeeCode: "LK-REP-001",
        department: "Sales",
        designation: "Sales Rep A",
      },
    });

    // 3. Sales Rep B
    const rep2Pass = await bcrypt.hash("Rep2@123", 10);
    const rep2 = await prisma.user.upsert({
      where: { email: "brep@learnerskart.com" },
      update: {
        name: "Sales Representative",
        role: "SALES_REPRESENTATIVE",
        passwordHash: rep2Pass,
        phone: "+91 98445 91589",
        isActive: true,
      },
      create: {
        name: "Sales Representative",
        email: "brep@learnerskart.com",
        role: "SALES_REPRESENTATIVE",
        passwordHash: rep2Pass,
        phone: "+91 98445 91589",
        isActive: true,
      },
    });

    await prisma.employeeProfile.upsert({
      where: { userId: rep2.id },
      update: { department: "Sales", designation: "Sales Rep B" },
      create: {
        userId: rep2.id,
        employeeCode: "LK-REP-002",
        department: "Sales",
        designation: "Sales Rep B",
      },
    });

    // 4. Marketing
    const mktPass = await bcrypt.hash("Marketing@123", 10);
    const mkt = await prisma.user.upsert({
      where: { email: "marketing@learnerskart.com" },
      update: {
        name: "Marketing",
        role: "MARKETING",
        passwordHash: mktPass,
        phone: "+91 98445 91589",
        isActive: true,
      },
      create: {
        name: "Marketing",
        email: "marketing@learnerskart.com",
        role: "MARKETING",
        passwordHash: mktPass,
        phone: "+91 98445 91589",
        isActive: true,
      },
    });

    await prisma.employeeProfile.upsert({
      where: { userId: mkt.id },
      update: { department: "Marketing", designation: "Marketing Executive" },
      create: {
        userId: mkt.id,
        employeeCode: "LK-MKT-001",
        department: "Marketing",
        designation: "Marketing Executive",
      },
    });

    // 3. Courses
    const courses = [
      {
        courseCode: "LK-CRS-PMP",
        name: "PMP® - Project Management Professional",
        category: "Project Management",
        certificationProvider: "PMI",
        description: "Globally recognized project management certification.",
        durationHours: 35,
        basePrice: 35000,
        discountAmount: 5000,
      },
      {
        courseCode: "LK-CRS-CSM",
        name: "CSM® - Certified ScrumMaster",
        category: "Agile & Scrum",
        certificationProvider: "Scrum Alliance",
        description: "Hands-on Scrum ceremonies and servant leadership.",
        durationHours: 16,
        basePrice: 24000,
        discountAmount: 2000,
      },
    ];

    for (const c of courses) {
      await prisma.course.upsert({
        where: { courseCode: c.courseCode },
        update: {},
        create: c,
      });
    }

    console.log("✓ Hostinger MySQL initialized with Admin, Sales Rep, and Courses!");
  } catch (seedErr) {
    console.warn("Notice: Seeding warning:", seedErr.message);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(console.error);
