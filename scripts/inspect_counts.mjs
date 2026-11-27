import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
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
  console.log("CURRENT DATABASE RECORD COUNTS:");
  console.log(JSON.stringify(counts, null, 2));
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect());
