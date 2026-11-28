import { PrismaClient } from "@prisma/client";

const hosts = [
  "ep-empty-tree-bisn2fmb.c-5.ap-southeast-1.aws.neon.tech",
  "ep-empty-tree-bisn2fmb-pooler.c-5.ap-southeast-1.aws.neon.tech",
];

async function test() {
  for (const host of hosts) {
    const url = `postgresql://neondb_owner:npg_viy2ae7PrHKN@${host}/neondb?sslmode=require`;
    console.log(`Testing host: ${host}`);
    const prisma = new PrismaClient({ datasources: { db: { url } } });
    try {
      const count = await prisma.user.count();
      console.log(`>>> SUCCESS on ${host}! User count:`, count);
      await prisma.$disconnect();
      return;
    } catch (err) {
      console.log(`>>> FAILED on ${host}:`, err.message);
      await prisma.$disconnect();
    }
  }
}

test();
