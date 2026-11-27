import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { LeadStatus, LeadSource, Priority } from "@prisma/client";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status");
    const source = searchParams.get("source");
    const courseId = searchParams.get("courseId");
    const assignedRepId = searchParams.get("assignedRepId");
    const priority = searchParams.get("priority");

    const where: any = {};

    // Role-based visibility: Sales reps see only their assigned leads unless manager/admin
    if (user.role === "SALES_REPRESENTATIVE") {
      where.assignedSalesRepId = user.id;
    } else if (assignedRepId) {
      where.assignedSalesRepId = assignedRepId;
    }

    if (status) where.leadStatus = status as LeadStatus;
    if (source) where.leadSource = source as LeadSource;
    if (courseId) where.interestedCourseId = courseId;
    if (priority) where.priority = priority as Priority;

    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { phoneNumber: { contains: search, mode: "insensitive" } },
        { leadCode: { contains: search, mode: "insensitive" } },
        { city: { contains: search, mode: "insensitive" } },
      ];
    }

    const leads = await prisma.lead.findMany({
      where,
      include: {
        course: { select: { id: true, name: true, courseCode: true, basePrice: true } },
        assignedSalesRep: { select: { id: true, name: true, email: true } },
        createdBy: { select: { id: true, name: true } },
        _count: { select: { calls: true, followUps: true, activities: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ leads });
  } catch (error: any) {
    console.error("GET /api/leads error:", error);
    return NextResponse.json(
      { error: "Failed to fetch leads" },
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
      fullName,
      email,
      phoneNumber,
      whatsappNumber,
      city,
      state,
      country,
      interestedCourseId,
      leadSource,
      campaign,
      assignedSalesRepId,
      priority,
      notes,
      expectedRevenue,
      consentObtained,
    } = body;

    if (!fullName || !email || !phoneNumber) {
      return NextResponse.json(
        { error: "Full Name, Email, and Phone Number are required" },
        { status: 400 }
      );
    }

    // Duplicate detection
    const existing = await prisma.lead.findFirst({
      where: {
        OR: [
          { email: email.toLowerCase().trim() },
          { phoneNumber: phoneNumber.trim() },
        ],
      },
    });

    if (existing) {
      return NextResponse.json(
        {
          error: `Duplicate detected: A lead with this ${
            existing.email.toLowerCase() === email.toLowerCase().trim()
              ? "email"
              : "phone number"
          } already exists (${existing.leadCode} - ${existing.fullName}).`,
          duplicateLeadId: existing.id,
        },
        { status: 409 }
      );
    }

    // Generate unique Lead Code: LK-LD-YYYY-XXXX
    const count = await prisma.lead.count();
    const year = new Date().getFullYear();
    const leadCode = `LK-LD-${year}-${String(count + 1).padStart(4, "0")}`;

    const lead = await prisma.lead.create({
      data: {
        leadCode,
        fullName: fullName.trim(),
        email: email.toLowerCase().trim(),
        phoneNumber: phoneNumber.trim(),
        whatsappNumber: whatsappNumber?.trim() || null,
        city: city || null,
        state: state || "Karnataka",
        country: country || "India",
        interestedCourseId: interestedCourseId || null,
        leadSource: (leadSource as LeadSource) || LeadSource.WEBSITE,
        campaign: campaign || null,
        assignedSalesRepId: assignedSalesRepId || user.id,
        createdById: user.id,
        priority: (priority as Priority) || Priority.MEDIUM,
        notes: notes || null,
        expectedRevenue: expectedRevenue ? parseFloat(expectedRevenue) : null,
        consentObtained: consentObtained ?? true,
        consentTimestamp: new Date(),
        ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
        activities: {
          create: {
            actorId: user.id,
            activityType: "LEAD_CREATED",
            description: `Lead created by ${user.name} with source ${leadSource || "WEBSITE"}`,
          },
        },
      },
      include: {
        course: true,
        assignedSalesRep: true,
      },
    });

    return NextResponse.json({ success: true, lead }, { status: 201 });
  } catch (error: any) {
    console.error("POST /api/leads error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create lead" },
      { status: 500 }
    );
  }
}
