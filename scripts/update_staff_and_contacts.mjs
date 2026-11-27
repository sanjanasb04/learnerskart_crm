import { PrismaClient, Role } from "@prisma/client";

const prisma = new PrismaClient();

async function updateStaffAndContacts() {
  console.log("Updating staff names and contact details to match exact user specifications...");

  // 1. Super Admin: Shantayya
  await prisma.user.updateMany({
    where: {
      OR: [
        { role: Role.SUPER_ADMIN },
        { email: "admin@learnerskart.com" }
      ]
    },
    data: {
      name: "Shantayya",
      phone: "+91 98445 91589",
    }
  });

  // 2. Sales Manager: Shantayya
  await prisma.user.updateMany({
    where: {
      OR: [
        { role: Role.SALES_MANAGER },
        { email: "manager@learnerskart.com" }
      ]
    },
    data: {
      name: "Shantayya",
      phone: "+91 98445 91589",
    }
  });

  // 3. Sales Representative 1 (No personal names)
  await prisma.user.updateMany({
    where: { email: "rep1@learnerskart.com" },
    data: {
      name: "Sales Representative 1",
      phone: "+91 98445 91589",
    }
  });

  // 4. Sales Representative 2 (No personal names)
  await prisma.user.updateMany({
    where: { email: "rep2@learnerskart.com" },
    data: {
      name: "Sales Representative 2",
      phone: "+1 (617) 271-8477",
    }
  });

  // 5. Counsellor (No personal names)
  await prisma.user.updateMany({
    where: { role: Role.COUNSELLOR },
    data: {
      name: "Academic Counsellor",
      phone: "+91 98445 91589",
    }
  });

  // 6. Trainer (No personal names)
  await prisma.user.updateMany({
    where: { role: Role.TRAINER },
    data: {
      name: "Technical Trainer",
      phone: "+91 98445 91589",
    }
  });

  // 7. Accounts (No personal names)
  await prisma.user.updateMany({
    where: { role: Role.ACCOUNTS },
    data: {
      name: "Finance & Accounts Officer",
      phone: "+91 98445 91589",
    }
  });

  // Also update any other Sales Representatives to generic titles
  const otherReps = await prisma.user.findMany({
    where: {
      role: Role.SALES_REPRESENTATIVE,
      email: { notIn: ["rep1@learnerskart.com", "rep2@learnerskart.com"] }
    }
  });

  let repIndex = 3;
  for (const rep of otherReps) {
    await prisma.user.update({
      where: { id: rep.id },
      data: {
        name: `Sales Representative ${repIndex++}`,
        phone: "+91 98445 91589"
      }
    });
  }

  // Verify updated list
  const allUsers = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, phone: true }
  });
  console.log("Updated Users in Database:");
  console.log(JSON.stringify(allUsers, null, 2));

  await prisma.$disconnect();
}

updateStaffAndContacts().catch((e) => {
  console.error("Error updating staff and contacts:", e);
  process.exit(1);
});
