import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function purgeDemoData() {
  console.log("=== Purging all pre-stored demo interaction records ===");

  // 1. Delete dependent leaf records first
  console.log("Deleting lead activities...");
  await prisma.leadActivity.deleteMany({});

  console.log("Deleting calls...");
  await prisma.call.deleteMany({});

  console.log("Deleting follow-ups...");
  await prisma.followUp.deleteMany({});

  console.log("Deleting certificates...");
  await prisma.certificate.deleteMany({});

  console.log("Deleting payments...");
  await prisma.payment.deleteMany({});

  console.log("Deleting enrolments...");
  await prisma.enrolment.deleteMany({});

  console.log("Deleting deals...");
  await prisma.deal.deleteMany({});

  console.log("Deleting learners...");
  await prisma.learner.deleteMany({});

  console.log("Deleting contacts...");
  await prisma.contact.deleteMany({});

  console.log("Deleting leads...");
  await prisma.lead.deleteMany({});

  console.log("Deleting website events...");
  await prisma.websiteEvent.deleteMany({});

  console.log("Deleting notifications...");
  await prisma.notification.deleteMany({});

  console.log("Deleting audit logs...");
  await prisma.auditLog.deleteMany({});

  // 2. Reset batch seats filled to 0
  console.log("Resetting batch seats filled to 0...");
  await prisma.batch.updateMany({
    data: {
      seatsFilled: 0,
    },
  });

  console.log("=== Purge complete! Verifying remaining counts ===");

  const counts = {
    users: await prisma.user.count(),
    employeeProfiles: await prisma.employeeProfile.count(),
    courses: await prisma.course.count(),
    batches: await prisma.batch.count(),
    leads: await prisma.lead.count(),
    contacts: await prisma.contact.count(),
    deals: await prisma.deal.count(),
    learners: await prisma.learner.count(),
    enrolments: await prisma.enrolment.count(),
    payments: await prisma.payment.count(),
    certificates: await prisma.certificate.count(),
    calls: await prisma.call.count(),
    followUps: await prisma.followUp.count(),
    leadActivities: await prisma.leadActivity.count(),
    websiteEvents: await prisma.websiteEvent.count(),
    notifications: await prisma.notification.count(),
    auditLogs: await prisma.auditLog.count(),
  };

  console.log("FINAL CLEAN DATABASE STATE:");
  console.log(JSON.stringify(counts, null, 2));
}

purgeDemoData()
  .catch((e) => {
    console.error("Purge error:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
