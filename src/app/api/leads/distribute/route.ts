import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { FollowUpStatus, FollowUpType, LeadStatus } from "@prisma/client";

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const isAdminUser =
      user.role === "SUPER_ADMIN" ||
      user.role === "ADMIN" ||
      user.role === "SALES_MANAGER";

    if (!isAdminUser) {
      return NextResponse.json(
        { error: "Access denied: Only Administrators can distribute leads to sales representatives." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const {
      leadIds,
      distributeAllUnassigned = false,
      mode = "ROUND_ROBIN",
      assignedSalesRepId,
      repIds,
    } = body as {
      leadIds?: string[];
      distributeAllUnassigned?: boolean;
      mode?: "ROUND_ROBIN" | "SPECIFIC_REP" | "UNASSIGNED";
      assignedSalesRepId?: string;
      repIds?: string[];
    };

    // Fetch active sales representatives
    const activeReps = await prisma.user.findMany({
      where: {
        role: "SALES_REPRESENTATIVE",
        isActive: true,
        ...(Array.isArray(repIds) && repIds.length > 0 ? { id: { in: repIds } } : {}),
      },
      include: { _count: { select: { assignedLeads: true } } },
      orderBy: { assignedLeads: { _count: "asc" } },
    });

    if (mode !== "UNASSIGNED" && activeReps.length === 0) {
      return NextResponse.json(
        { error: "No active Sales Representatives available for distribution." },
        { status: 400 }
      );
    }

    let specificRep: (typeof activeReps)[number] | null = null;
    if (mode === "SPECIFIC_REP") {
      specificRep = activeReps.find((r) => r.id === assignedSalesRepId) || null;
      if (!specificRep) {
        return NextResponse.json(
          { error: "Selected Sales Representative was not found or is inactive." },
          { status: 400 }
        );
      }
    }

    // Determine target leads
    const targetWhere = distributeAllUnassigned
      ? {
          assignedSalesRepId: null,
          leadStatus: { notIn: [LeadStatus.LOST, LeadStatus.NOT_INTERESTED, LeadStatus.CONVERTED] },
        }
      : {
          id: { in: Array.isArray(leadIds) ? leadIds : [] },
        };

    const targetLeads = await prisma.lead.findMany({
      where: targetWhere,
      select: { id: true, fullName: true, leadStatus: true, assignedSalesRepId: true },
      orderBy: { createdAt: "asc" },
    });

    if (targetLeads.length === 0) {
      return NextResponse.json(
        { error: distributeAllUnassigned ? "No unassigned active leads found to distribute." : "Please select at least one lead to distribute." },
        { status: 400 }
      );
    }

    let cursor = 0;
    let distributedCount = 0;
    const perRepSummary: Record<string, { name: string; count: number }> = {};

    for (const lead of targetLeads) {
      let targetRep: (typeof activeReps)[number] | null = null;
      if (mode === "SPECIFIC_REP") {
        targetRep = specificRep;
      } else if (mode === "ROUND_ROBIN") {
        targetRep = activeReps[cursor % activeReps.length];
        cursor++;
      }

      const newRepId = targetRep ? targetRep.id : null;
      await prisma.lead.update({
        where: { id: lead.id },
        data: {
          assignedSalesRepId: newRepId,
          activities: {
            create: {
              actorId: user.id,
              activityType: "ASSIGNMENT_CHANGED",
              description: targetRep
                ? `Lead distributed to ${targetRep.name} (${targetRep.email}) by ${user.name}`
                : `Lead unassigned by ${user.name}`,
            },
          },
        },
      });

      if (newRepId && targetRep) {
        const updatedPending = await prisma.followUp.updateMany({
          where: { leadId: lead.id, status: FollowUpStatus.PENDING },
          data: { assignedToId: newRepId },
        });

        if (
          updatedPending.count === 0 &&
          lead.leadStatus !== LeadStatus.CONVERTED &&
          lead.leadStatus !== LeadStatus.LOST &&
          lead.leadStatus !== LeadStatus.NOT_INTERESTED
        ) {
          const due = new Date();
          due.setHours(due.getHours() + 2);
          await prisma.followUp.create({
            data: {
              leadId: lead.id,
              assignedToId: newRepId,
              scheduledDate: due,
              type: FollowUpType.CALL,
              status: FollowUpStatus.PENDING,
              title: `Initial follow-up with ${lead.fullName}`,
              completionNotes: `Distributed by ${user.name}`,
            },
          });
        }

        if (!perRepSummary[targetRep.id]) {
          perRepSummary[targetRep.id] = { name: targetRep.name, count: 0 };
        }
        perRepSummary[targetRep.id].count++;
      }

      distributedCount++;
    }

    return NextResponse.json({
      success: true,
      distributed: distributedCount,
      mode,
      breakdown: Object.values(perRepSummary),
    });
  } catch (error: any) {
    console.error("POST /api/leads/distribute error:", error);
    return NextResponse.json(
      { error: "Failed to distribute leads: " + (error.message || "Unknown error") },
      { status: 500 }
    );
  }
}
