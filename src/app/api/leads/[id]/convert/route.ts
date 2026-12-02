import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { DealStage, LeadStatus } from "@prisma/client";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (user.role === "MARKETING") {
      return NextResponse.json(
        { error: "Marketing role cannot convert leads to deals." },
        { status: 403 }
      );
    }

    const lead = await prisma.lead.findUnique({
      where: { id: params.id },
      include: { course: true },
    });

    if (!lead) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    if (
      user.role === "SALES_REPRESENTATIVE" &&
      (lead.assignedSalesRepId !== user.id ||
        lead.leadStatus === LeadStatus.LOST ||
        lead.leadStatus === LeadStatus.NOT_INTERESTED)
    ) {
      return NextResponse.json(
        { error: "Access denied: You can only convert active leads assigned to you." },
        { status: 403 }
      );
    }

    if (lead.leadStatus === LeadStatus.CONVERTED) {
      return NextResponse.json(
        { error: "This lead has already been converted" },
        { status: 400 }
      );
    }

    const body = await req.json();
    const {
      dealTitle,
      dealValue,
      courseId,
      batchId,
      stage,
      expectedCloseDate,
      companyName,
      jobTitle,
    } = body;

    const targetCourseId = courseId || lead.interestedCourseId;
    if (!targetCourseId) {
      return NextResponse.json(
        { error: "A course must be selected to create a sales deal" },
        { status: 400 }
      );
    }

    const year = new Date().getFullYear();

    // 1. Create or Find Contact
    let contact = await prisma.contact.findFirst({
      where: {
        OR: [
          { email: lead.email.toLowerCase().trim() },
          { phoneNumber: lead.phoneNumber.trim() },
        ],
      },
    });

    if (!contact) {
      const contactCount = await prisma.contact.count();
      const contactCode = `LK-CNT-${year}-${String(contactCount + 1).padStart(4, "0")}`;

      contact = await prisma.contact.create({
        data: {
          contactCode,
          fullName: lead.fullName,
          email: lead.email.toLowerCase().trim(),
          phoneNumber: lead.phoneNumber.trim(),
          whatsappNumber: lead.whatsappNumber,
          city: lead.city,
          state: lead.state,
          country: lead.country,
          companyName: companyName || null,
          jobTitle: jobTitle || null,
          convertedFromLeadId: lead.id,
        },
      });
    }

    // 2. Create Deal
    const dealCount = await prisma.deal.count();
    const dealCode = `LK-DL-${year}-${String(dealCount + 1).padStart(4, "0")}`;

    const value = dealValue
      ? parseFloat(dealValue)
      : lead.expectedRevenue
      ? Number(lead.expectedRevenue)
      : lead.course
      ? Number(lead.course.basePrice)
      : 15000;

    const deal = await prisma.deal.create({
      data: {
        dealCode,
        title: dealTitle || `${lead.fullName} - Course Deal`,
        contactId: contact.id,
        courseId: targetCourseId,
        batchId: batchId || null,
        assignedRepId: lead.assignedSalesRepId || user.id,
        stage: (stage as DealStage) || DealStage.QUALIFIED,
        dealValue: value,
        expectedCloseDate: expectedCloseDate ? new Date(expectedCloseDate) : null,
      },
      include: {
        contact: true,
        course: true,
      },
    });

    // 3. Update Lead status to CONVERTED
    await prisma.lead.update({
      where: { id: lead.id },
      data: {
        leadStatus: LeadStatus.CONVERTED,
        activities: {
          create: {
            actorId: user.id,
            activityType: "CONVERTED_TO_DEAL",
            description: `Lead converted to Contact (${contact.contactCode}) and Deal (${deal.dealCode} - ₹${value.toLocaleString("en-IN")}) by ${user.name}`,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      contact,
      deal,
    });
  } catch (error: any) {
    console.error("Conversion error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to convert lead" },
      { status: 500 }
    );
  }
}
