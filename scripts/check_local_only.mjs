import { PrismaClient } from "@prisma/client";

async function checkLocal() {
  const local = new PrismaClient({
    datasources: {
      db: {
        url: "postgresql://postgres:postgrespassword@localhost:5433/learnerskart_crm?schema=public",
      },
    },
  });

  const users = await local.user.findMany({
    select: { id: true, name: true, email: true, role: true },
  });
  const leads = await local.lead.findMany();
  console.log("Local Users count:", users.length, users);
  console.log("Local Leads count:", leads.length);

  await local.$disconnect();
}

checkLocal().catch(console.error);
