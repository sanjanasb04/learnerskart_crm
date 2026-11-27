import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
async function run() {
  const users = await prisma.user.findMany({ select: { id: true, name: true, email: true, role: true, phone: true } });
  console.log(JSON.stringify(users, null, 2));
  await prisma.$disconnect();
}
run();
