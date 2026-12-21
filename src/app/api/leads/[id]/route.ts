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

    if (
      user.role === "SALES_REPRESENTATIVE" &&
      (lead.assignedSalesRepId !== user.id ||
        lead.leadStatus === "LOST" ||
        lead.leadStatus === "NOT_INTERESTED")
    ) {
      return NextResponse.json(
        { error: "Access denied: You can only view active leads assigned to you." },
        { status: 403 }
      );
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

    const isAdminUser = user.role === "SUPER_ADMIN" || user.role === "ADMIN" || user.role === "SALES_MANAGER";
    const isMarketingUser = user.role === "MARKETING";
    const isSalesRepUser = user.role === "SALES_REPRESENTATIVE";

    if (
      isSalesRepUser &&
      (currentLead.assignedSalesRepId !== user.id ||
        currentLead.leadStatus === "LOST" ||
        currentLead.leadStatus === "NOT_INTERESTED")
    ) {
      return NextResponse.json(
        { error: "Access denied: You can only update active leads assigned to you." },
        { status: 403 }
      );
    }

    if (isSalesRepUser && body.assignedSalesRepId !== undefined && body.assignedSalesRepId !== currentLead.assignedSalesRepId) {
      return NextResponse.json(
        { error: "Only administrators can assign or reassign leads." },
        { status: 403 }
      );
    }

    if (isMarketingUser) {
      const forbiddenForMarketing = ["assignedSalesRepId", "leadStatus", "expectedRevenue", "fullName", "email", "phoneNumber", "priority"];
      if (forbiddenForMarketing.some((k) => body[k] !== undefined)) {
        return NextResponse.json(
          { error: "Marketing role can only update lead resources (source, campaign, UTM tags, landing page, course, and notes)." },
          { status: 403 }
        );
      }
    }

    const updateData: any = {};
    const activitiesToCreate: any[] = [];

    if (isAdminUser || isSalesRepUser) {
      if (body.fullName !== undefined) updateData.fullName = body.fullName;
      if (body.email !== undefined) updateData.email = body.email.toLowerCase().trim();
      if (body.phoneNumber !== undefined) updateData.phoneNumber = body.phoneNumber.trim();
      if (body.whatsappNumber !== undefined) updateData.whatsappNumber = body.whatsappNumber;
      if (body.city !== undefined) updateData.city = body.city;
      if (body.state !== undefined) updateData.state = body.state;
      if (body.designation !== undefined) updateData.designation = body.designation?.trim() || null;
      if (body.linkedinUrl !== undefined) updateData.linkedinUrl = body.linkedinUrl?.trim() || null;
      if (body.priority !== undefined) updateData.priority = body.priority;
      if (body.expectedRevenue !== undefined) updateData.expectedRevenue = parseFloat(body.expectedRevenue);
    }

    // Resource & course fields (editable by Admin, Marketing, and assigned Rep)
    if (body.interestedCourseId !== undefined) updateData.interestedCourseId = body.interestedCourseId || null;
    if (body.leadSource !== undefined) updateData.leadSource = body.leadSource;
    if (body.campaign !== undefined) updateData.campaign = body.campaign;
    if (body.utmSource !== undefined) updateData.utmSource = body.utmSource;
    if (body.utmMedium !== undefined) updateData.utmMedium = body.utmMedium;
    if (body.utmCampaign !== undefined) updateData.utmCampaign = body.utmCampaign;
    if (body.utmTerm !== undefined) updateData.utmTerm = body.utmTerm;
    if (body.utmContent !== undefined) updateData.utmContent = body.utmContent;
    if (body.landingPageUrl !== undefined) updateData.landingPageUrl = body.landingPageUrl;
    if (body.notes !== undefined) updateData.notes = body.notes;

    if (isMarketingUser && Object.keys(updateData).length > 0 && !body.addNote) {
      activitiesToCreate.push({
        actorId: user.id,
        activityType: "NOTE_ADDED",
        description: `Lead marketing resources updated by ${user.name} (Source: ${body.leadSource || currentLead.leadSource}${body.campaign ? `, Campaign: ${body.campaign}` : ""})`,
      });
    }

    if (isAdminUser && body.assignedSalesRepId !== undefined && body.assignedSalesRepId !== currentLead.assignedSalesRepId) {
      const targetRep = body.assignedSalesRepId
        ? await prisma.user.findUnique({ where: { id: body.assignedSalesRepId }, select: { name: true, email: true } })
        : null;
      updateData.assignedSalesRepId = body.assignedSalesRepId || null;
      activitiesToCreate.push({
        actorId: user.id,
        activityType: "ASSIGNMENT_CHANGED",
        description: `Lead assigned to ${targetRep ? `${targetRep.name} (${targetRep.email})` : "Unassigned"} by ${user.name}`,
      });

      if (body.assignedSalesRepId) {
        const pendingUpdated = await prisma.followUp.updateMany({
          where: { leadId: params.id, status: "PENDING" },
          data: { assignedToId: body.assignedSalesRepId },
        });
        if (
          pendingUpdated.count === 0 &&
          currentLead.leadStatus !== "CONVERTED" &&
          currentLead.leadStatus !== "LOST" &&
          currentLead.leadStatus !== "NOT_INTERESTED"
        ) {
          const due = new Date();
          due.setHours(due.getHours() + 2);
          await prisma.followUp.create({
            data: {
              leadId: params.id,
              assignedToId: body.assignedSalesRepId,
              scheduledDate: due,
              type: "CALL",
              status: "PENDING",
              title: `Initial follow-up with ${currentLead.fullName}`,
              completionNotes: `Assigned to ${targetRep?.name || "Sales Representative"} by ${user.name}`,
            },
          });
        }
      }
    }

    if ((isAdminUser || isSalesRepUser) && body.leadStatus !== undefined && body.leadStatus !== currentLead.leadStatus) {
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
