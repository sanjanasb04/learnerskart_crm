import { PrismaClient } from "@prisma/client";

const neonUrl = "postgresql://neondb_owner:npg_viy2ae7PrHKN@ep-empty-tree-bisn2fmb-pooler.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=require";
const localUrl = process.env.DATABASE_URL || "postgresql://postgres:postgrespassword@localhost:5433/learnerskart_crm?schema=public";

async function renameAdmin(url, label) {
  const prisma = new PrismaClient({ datasources: { db: { url } } });
  const updated = await prisma.user.updateMany({
    where: { email: "admin@learnerskart.com" },
    data: { name: "Admin" },
  });
  console.log(`✓ Updated Admin name to 'Admin' on ${label}:`, updated.count, "record(s)");
  await prisma.$disconnect();
}

async function run() {
  await renameAdmin(neonUrl, "NEON CLOUD");
  await renameAdmin(localUrl, "LOCAL");
}

run().catch(console.error);
