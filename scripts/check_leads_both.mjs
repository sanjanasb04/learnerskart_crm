import { PrismaClient } from "@prisma/client";

async function check() {
  const neon = new PrismaClient({
    datasources: {
      db: {
        url: "postgresql://neondb_owner:npg_LK7bV0Unmvxq@ep-empty-tree-bisn2fmb-pooler.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=require",
      },
    },
  });

  const local = new PrismaClient({
    datasources: {
      db: {
        url: "postgresql://postgres:postgrespassword@localhost:5433/learnerskart_crm?schema=public",
      },
    },
  });

  try {
    const neonLeads = await neon.lead.findMany({
      include: { assignedSalesRep: true, course: true },
    });
    console.log(`=== NEON LEADS (${neonLeads.length}) ===`);
    for (const l of neonLeads) {
      console.log(`- [${l.leadCode}] ${l.fullName} (${l.email}) | Status: ${l.leadStatus} | Assigned: ${l.assignedSalesRep?.name}`);
    }

    const localLeads = await local.lead.findMany({
      include: { assignedSalesRep: true, course: true },
    });
    console.log(`\n=== LOCAL LEADS (${localLeads.length}) ===`);
    for (const l of localLeads) {
      console.log(`- [${l.leadCode}] ${l.fullName} (${l.email}) | Status: ${l.leadStatus} | Assigned: ${l.assignedSalesRep?.name}`);
    }
  } catch (err) {
    console.error("Error checking leads:", err);
  } finally {
    await neon.$disconnect();
    await local.$disconnect();
  }
}

check();
