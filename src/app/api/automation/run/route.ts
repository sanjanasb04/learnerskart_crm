import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { FollowUpStatus, CertificateEligibility, CertificateStatus, LearnerStatus } from "@prisma/client";

export async function POST(req: NextRequest) {
  try {
    const now = new Date();
    const actionsTaken: string[] = [];

    // 1. Check for unassigned NEW leads and round-robin assign to active sales reps
    const unassignedLeads = await prisma.lead.findMany({
      where: { assignedSalesRepId: null, leadStatus: "NEW" },
      take: 20,
    });

    if (unassignedLeads.length > 0) {
      const reps = await prisma.user.findMany({
        where: { role: "SALES_REPRESENTATIVE", isActive: true },
        select: { id: true, name: true },
      });

      if (reps.length > 0) {
        for (let i = 0; i < unassignedLeads.length; i++) {
          const rep = reps[i % reps.length];
          await prisma.lead.update({
            where: { id: unassignedLeads[i].id },
            data: { assignedSalesRepId: rep.id },
          });
        }
        actionsTaken.push(`Auto-assigned ${unassignedLeads.length} leads across ${reps.length} sales reps.`);
      }
    }

    // 2. Identify overdue follow-ups and generate in-app notifications
    const overdueFollowUps = await prisma.followUp.findMany({
      where: {
        status: FollowUpStatus.PENDING,
        scheduledDate: { lt: now },
      },
      include: {
        assignee: true,
        lead: true,
      },
      take: 30,
    });

    let notificationsCreated = 0;
    for (const fu of overdueFollowUps) {
      if (fu.assignedToId) {
        // Check if notification already exists to avoid spamming
        const exists = await prisma.notification.findFirst({
          where: {
            userId: fu.assignedToId,
            title: { contains: `Overdue Follow-up: ${fu.lead?.fullName || "Lead"}` },
            createdAt: { gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) },
          },
        });

        if (!exists) {
          await prisma.notification.create({
            data: {
              userId: fu.assignedToId,
              title: `Overdue Follow-up: ${fu.lead?.fullName || "Learner"}`,
              message: `Task "${fu.title}" was due at ${fu.scheduledDate.toLocaleTimeString("en-IN")}. Please contact immediately.`,
              actionUrl: `/follow-ups?id=${fu.id}`,
            },
          });
          notificationsCreated++;
        }
      }
    }
    if (notificationsCreated > 0) {
      actionsTaken.push(`Triggered ${notificationsCreated} urgent notifications for overdue follow-up calls.`);
    }

    // 3. Mark Certificate Eligibility for Enrolments reaching 100% progress
    const eligibleEnrolments = await prisma.enrolment.findMany({
      where: {
        progressPercentage: { gte: 100 },
        certificateEligibility: CertificateEligibility.NOT_ELIGIBLE,
      },
      take: 20,
    });

    for (const enr of eligibleEnrolments) {
      await prisma.enrolment.update({
        where: { id: enr.id },
        data: {
          certificateEligibility: CertificateEligibility.ELIGIBLE,
          learningStatus: LearnerStatus.COMPLETED,
          completionDate: enr.completionDate || now,
        },
      });
    }
    if (eligibleEnrolments.length > 0) {
      actionsTaken.push(`Marked ${eligibleEnrolments.length} 100% completed enrolments as eligible for course certificates.`);
    }

    return NextResponse.json({
      success: true,
      timestamp: now.toISOString(),
      summary: actionsTaken.length > 0 ? actionsTaken : ["All automation triggers evaluated. CRM in sync."],
    });
  } catch (error: any) {
    console.error("Automation runner error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
