import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const neonUrl = "postgresql://neondb_owner:npg_viy2ae7PrHKN@ep-empty-tree-bisn2fmb-pooler.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=require";
const localUrl = process.env.DATABASE_URL || "postgresql://postgres:postgrespassword@localhost:5433/learnerskart_crm?schema=public";

async function simplify(dbUrl, dbName) {
  console.log(`\n=== Simplifying Staff to 2 Accounts on ${dbName} ===`);
  const prisma = new PrismaClient({ datasources: { db: { url: dbUrl } } });

  const adminPass = await bcrypt.hash("Admin@123", 10);
  const repPass = await bcrypt.hash("Rep@123", 10);

  // 1. Upsert Admin: Shantayya
  const admin = await prisma.user.upsert({
    where: { email: "admin@learnerskart.com" },
    update: {
      name: "Shantayya",
      role: "SUPER_ADMIN",
      passwordHash: adminPass,
      phone: "+91 98445 91589",
      isActive: true,
    },
    create: {
      name: "Shantayya",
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
  console.log(`✓ Admin ready: Shantayya (admin@learnerskart.com)`);

  // 2. Upsert Sales Rep: Sales Representative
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
  console.log(`✓ Sales Rep ready: Sales Representative (rep@learnerskart.com)`);

  // 3. Re-assign any existing leads and follow-ups to the single Sales Rep
  await prisma.lead.updateMany({
    data: { assignedSalesRepId: rep.id },
  });
  await prisma.followUp.updateMany({
    data: { assignedToId: rep.id },
  });
  await prisma.batch.updateMany({
    data: { trainerId: admin.id },
  });
  console.log(`✓ Re-assigned leads, follow-ups, and batches.`);

  // 4. Remove unused accounts
  const unusedEmails = [
    "manager@learnerskart.com",
    "rep1@learnerskart.com",
    "rep2@learnerskart.com",
    "counsellor@learnerskart.com",
    "trainer@learnerskart.com",
    "accounts@learnerskart.com",
  ];

  for (const email of unusedEmails) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (user) {
      await prisma.employeeProfile.deleteMany({ where: { userId: user.id } });
      await prisma.user.delete({ where: { id: user.id } });
      console.log(`Removed unused role: ${email}`);
    }
  }

  const finalUsers = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true },
  });
  console.log("FINAL ACTIVE USERS:", finalUsers);

  await prisma.$disconnect();
}

async function run() {
  await simplify(neonUrl, "NEON CLOUD DATABASE");
  await simplify(localUrl, "LOCAL DATABASE");
}

run().catch(console.error);
