import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const lead = await prisma.lead.findUnique({
      where: { id: params.id },
      include: {
        course: true,
        assignedSalesRep: { select: { id: true, name: true, email: true, phone: true } },
        createdBy: { select: { id: true, name: true } },
        convertedContact: { include: { deals: true } },
        activities: {
          include: { actor: { select: { id: true, name: true } } },
          orderBy: { createdAt: "desc" },
        },
        calls: {
          include: { employee: { select: { id: true, name: true } } },
          orderBy: { callDateTime: "desc" },
        },
        followUps: {
          include: { assignee: { select: { id: true, name: true } } },
          orderBy: { scheduledDate: "asc" },
        },
      },
    });

    if (!lead) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    return NextResponse.json({ lead });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch lead" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const currentLead = await prisma.lead.findUnique({ where: { id: params.id } });
    if (!currentLead) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    const updateData: any = {};
    const activitiesToCreate: any[] = [];

    if (body.fullName !== undefined) updateData.fullName = body.fullName;
    if (body.email !== undefined) updateData.email = body.email.toLowerCase().trim();
    if (body.phoneNumber !== undefined) updateData.phoneNumber = body.phoneNumber.trim();
    if (body.whatsappNumber !== undefined) updateData.whatsappNumber = body.whatsappNumber;
    if (body.city !== undefined) updateData.city = body.city;
    if (body.state !== undefined) updateData.state = body.state;
    if (body.interestedCourseId !== undefined) updateData.interestedCourseId = body.interestedCourseId;
    if (body.priority !== undefined) updateData.priority = body.priority;
    if (body.notes !== undefined) updateData.notes = body.notes;
    if (body.expectedRevenue !== undefined) updateData.expectedRevenue = parseFloat(body.expectedRevenue);

    if (body.assignedSalesRepId !== undefined && body.assignedSalesRepId !== currentLead.assignedSalesRepId) {
      updateData.assignedSalesRepId = body.assignedSalesRepId;
      activitiesToCreate.push({
        actorId: user.id,
        activityType: "ASSIGNMENT_CHANGED",
        description: `Lead reassigned by ${user.name}`,
      });
    }

    if (body.leadStatus !== undefined && body.leadStatus !== currentLead.leadStatus) {
      updateData.leadStatus = body.leadStatus;
      activitiesToCreate.push({
        actorId: user.id,
        activityType: "STATUS_UPDATED",
        description: `Status changed from ${currentLead.leadStatus} to ${body.leadStatus} by ${user.name}`,
      });
    }

    if (body.addNote) {
      activitiesToCreate.push({
        actorId: user.id,
        activityType: "NOTE_ADDED",
        description: body.addNote,
      });
    }

    const updatedLead = await prisma.lead.update({
      where: { id: params.id },
      data: {
        ...updateData,
        activities: activitiesToCreate.length > 0 ? { create: activitiesToCreate } : undefined,
      },
      include: {
        course: true,
        assignedSalesRep: true,
      },
    });

    return NextResponse.json({ success: true, lead: updatedLead });
  } catch (error: any) {
    console.error("PATCH /api/leads/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update lead" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "SUPER_ADMIN" && user.role !== "ADMIN")) {
      return NextResponse.json(
        { error: "Only administrators can delete leads" },
        { status: 403 }
      );
    }

    await prisma.lead.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to delete lead" },
      { status: 500 }
    );
  }
}
