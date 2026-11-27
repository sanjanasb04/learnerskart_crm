import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { CallOutcome, FollowUpType } from "@prisma/client";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const employeeId = searchParams.get("employeeId");
    const outcome = searchParams.get("outcome");

    const where: any = {};
    if (user.role === "SALES_REPRESENTATIVE") {
      where.employeeId = user.id;
    } else if (employeeId) {
      where.employeeId = employeeId;
    }

    if (outcome) where.outcome = outcome as CallOutcome;

    const calls = await prisma.call.findMany({
      where,
      include: {
        lead: { select: { id: true, leadCode: true, fullName: true, phoneNumber: true, email: true } },
        contact: { select: { id: true, contactCode: true, fullName: true, phoneNumber: true } },
        learner: { select: { id: true, learnerCode: true, fullName: true, phoneNumber: true } },
        employee: { select: { id: true, name: true, email: true } },
      },
      orderBy: { callDateTime: "desc" },
    });

    // Calculate call KPIs
    const totalCalls = calls.length;
    const connectedCalls = calls.filter(
      (c) => c.outcome === "CONNECTED" || c.outcome === "INTERESTED" || c.outcome === "CALL_BACK_REQUESTED"
    ).length;
    const connectedRate = totalCalls > 0 ? Math.round((connectedCalls / totalCalls) * 100) : 0;
    const totalDurationSecs = calls.reduce((acc, c) => acc + (c.durationSeconds || 0), 0);
    const avgDurationSecs = totalCalls > 0 ? Math.round(totalDurationSecs / totalCalls) : 0;

    return NextResponse.json({
      calls,
      stats: {
        totalCalls,
        connectedCalls,
        connectedRate,
        totalDurationSecs,
        avgDurationSecs,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch calls" },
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
    const {
      leadId,
      contactId,
      learnerId,
      phoneNumber,
      durationSeconds,
      outcome,
      discussionNotes,
      nextFollowUpDate,
      nextAction,
    } = body;

    if (!phoneNumber || !outcome || !discussionNotes) {
      return NextResponse.json(
        { error: "Phone number, call outcome, and discussion notes are required" },
        { status: 400 }
      );
    }

    const call = await prisma.call.create({
      data: {
        leadId: leadId || null,
        contactId: contactId || null,
        learnerId: learnerId || null,
        employeeId: user.id,
        phoneNumber: phoneNumber.trim(),
        callDateTime: new Date(),
        durationSeconds: durationSeconds ? parseInt(durationSeconds) : 0,
        outcome: outcome as CallOutcome,
        discussionNotes,
        nextFollowUpDate: nextFollowUpDate ? new Date(nextFollowUpDate) : null,
        nextAction: nextAction || null,
      },
      include: {
        lead: true,
        employee: true,
      },
    });

    // If linked to a lead, update lastContactedDate & nextFollowUpDate, and record activity
    if (leadId) {
      await prisma.lead.update({
        where: { id: leadId },
        data: {
          lastContactedDate: new Date(),
          nextFollowUpDate: nextFollowUpDate ? new Date(nextFollowUpDate) : undefined,
          leadStatus:
            outcome === "INTERESTED"
              ? "INTERESTED"
              : outcome === "NOT_INTERESTED"
              ? "NOT_INTERESTED"
              : "CONTACTED",
          activities: {
            create: {
              actorId: user.id,
              activityType: "CALL_LOGGED",
              description: `Call logged by ${user.name}: Outcome '${outcome}' (${durationSeconds || 0}s). Notes: ${discussionNotes}`,
            },
          },
        },
      });
    }

    // Automatically create a follow-up task if nextFollowUpDate was scheduled!
    if (nextFollowUpDate) {
      await prisma.followUp.create({
        data: {
          leadId: leadId || null,
          learnerId: learnerId || null,
          assignedToId: user.id,
          scheduledDate: new Date(nextFollowUpDate),
          title: `Follow-up: ${nextAction || outcome} with ${phoneNumber}`,
          type: FollowUpType.CALL,
          status: "PENDING",
        },
      });
    }

    return NextResponse.json({ success: true, call }, { status: 201 });
  } catch (error: any) {
    console.error("Log call error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to log call" },
      { status: 500 }
    );
  }
}
