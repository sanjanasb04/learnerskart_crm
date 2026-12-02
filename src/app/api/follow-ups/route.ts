import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { FollowUpType, FollowUpStatus } from "@prisma/client";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const where: any = {};
    if (user.role === "SALES_REPRESENTATIVE") {
      where.assignedToId = user.id;
      where.OR = [
        { leadId: null },
        { lead: { leadStatus: { notIn: ["LOST", "NOT_INTERESTED"] } } },
      ];
    }

    const allFollowUps = await prisma.followUp.findMany({
      where,
      include: {
        lead: { select: { id: true, leadCode: true, fullName: true, phoneNumber: true, email: true, leadStatus: true } },
        deal: { select: { id: true, dealCode: true, title: true, dealValue: true, stage: true } },
        learner: { select: { id: true, learnerCode: true, fullName: true, phoneNumber: true } },
        assignee: { select: { id: true, name: true, email: true } },
      },
      orderBy: { scheduledDate: "asc" },
    });

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    const today = allFollowUps.filter(
      (f) =>
        f.status === "PENDING" &&
        new Date(f.scheduledDate) >= startOfToday &&
        new Date(f.scheduledDate) <= endOfToday
    );

    const overdue = allFollowUps.filter(
      (f) => f.status === "PENDING" && new Date(f.scheduledDate) < startOfToday
    );

    const upcoming = allFollowUps.filter(
      (f) => f.status === "PENDING" && new Date(f.scheduledDate) > endOfToday
    );

    const completed = allFollowUps.filter((f) => f.status === "COMPLETED");

    return NextResponse.json({
      all: allFollowUps,
      today,
      overdue,
      upcoming,
      completed,
      stats: {
        todayCount: today.length,
        overdueCount: overdue.length,
        upcomingCount: upcoming.length,
        completedCount: completed.length,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch follow-ups" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { leadId, dealId, learnerId, scheduledDate, title, type, assignedToId } = body;

    if (!scheduledDate || !title) {
      return NextResponse.json(
        { error: "Scheduled date and title are required" },
        { status: 400 }
      );
    }

    const followUp = await prisma.followUp.create({
      data: {
        leadId: leadId || null,
        dealId: dealId || null,
        learnerId: learnerId || null,
        assignedToId: assignedToId || user.id,
        scheduledDate: new Date(scheduledDate),
        title,
        type: (type as FollowUpType) || FollowUpType.CALL,
        status: FollowUpStatus.PENDING,
      },
      include: {
        lead: true,
        assignee: true,
      },
    });

    if (leadId) {
      await prisma.lead.update({
        where: { id: leadId },
        data: {
          nextFollowUpDate: new Date(scheduledDate),
          activities: {
            create: {
              actorId: user.id,
              activityType: "FOLLOW_UP_SCHEDULED",
              description: `Follow-up scheduled: "${title}" on ${new Date(scheduledDate).toLocaleDateString("en-IN")}`,
            },
          },
        },
      });
    }

    return NextResponse.json({ success: true, followUp }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to create follow-up" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { id, status, completionNotes, rescheduleDate } = body;

    if (!id) {
      return NextResponse.json({ error: "Follow-up ID is required" }, { status: 400 });
    }

    const updateData: any = {};
    if (status) updateData.status = status as FollowUpStatus;
    if (completionNotes !== undefined) updateData.completionNotes = completionNotes;
    if (status === "COMPLETED") updateData.completedAt = new Date();
    if (rescheduleDate) updateData.scheduledDate = new Date(rescheduleDate);

    const followUp = await prisma.followUp.update({
      where: { id },
      data: updateData,
      include: { lead: true },
    });

    if (followUp.leadId && status === "COMPLETED") {
      await prisma.lead.update({
        where: { id: followUp.leadId },
        data: {
          activities: {
            create: {
              actorId: user.id,
              activityType: "FOLLOW_UP_COMPLETED",
              description: `Follow-up completed: "${followUp.title}". Notes: ${completionNotes || "None"}`,
            },
          },
        },
      });
    }

    return NextResponse.json({ success: true, followUp });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to update follow-up" },
      { status: 500 }
    );
  }
}
