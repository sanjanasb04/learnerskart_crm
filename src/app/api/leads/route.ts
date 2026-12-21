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

    // Role-based visibility:
    // - Sales reps see ONLY their assigned active leads (no dead leads: LOST / NOT_INTERESTED)
    // - Admin & Marketing see all leads (filtered by optional query params)
    if (user.role === "SALES_REPRESENTATIVE") {
      where.assignedSalesRepId = user.id;
      if (status === "LOST" || status === "NOT_INTERESTED") {
        return NextResponse.json({ leads: [] });
      }
      where.leadStatus = status
        ? (status as LeadStatus)
        : { notIn: [LeadStatus.LOST, LeadStatus.NOT_INTERESTED] };
    } else {
      if (assignedRepId === "UNASSIGNED") {
        where.assignedSalesRepId = null;
      } else if (assignedRepId) {
        where.assignedSalesRepId = assignedRepId;
      }
      if (status) where.leadStatus = status as LeadStatus;
    }

    if (source) where.leadSource = source as LeadSource;
    if (courseId) where.interestedCourseId = courseId;
    if (priority) where.priority = priority as Priority;

    if (search) {
      where.OR = [
        { fullName: { contains: search } },
        { email: { contains: search } },
        { phoneNumber: { contains: search } },
        { leadCode: { contains: search } },
        { city: { contains: search } },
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
      designation,
      linkedinUrl,
      interestedCourseId,
      leadSource,
      campaign,
      assignedSalesRepId,
      priority,
      notes,
      expectedRevenue,
      consentObtained,
    } = body;

    const cleanEmail = email?.trim() ? email.toLowerCase().trim() : "Not provided";
    const cleanPhone = phoneNumber?.trim() ? phoneNumber.trim() : "Not provided";
    const cleanName =
      fullName?.trim() ||
      (cleanEmail !== "Not provided"
        ? cleanEmail.split("@")[0]
        : cleanPhone !== "Not provided"
        ? cleanPhone
        : "Unnamed Lead");

    // Duplicate detection only on provided non-empty email / phone
    const dupOr: any[] = [];
    if (cleanEmail !== "Not provided") dupOr.push({ email: cleanEmail });
    if (cleanPhone !== "Not provided") dupOr.push({ phoneNumber: cleanPhone });

    if (dupOr.length > 0) {
      const existing = await prisma.lead.findFirst({
        where: { OR: dupOr },
      });

      if (existing) {
        return NextResponse.json(
          {
            error: `Duplicate detected: A lead with this ${
              cleanEmail !== "Not provided" && existing.email.toLowerCase() === cleanEmail
                ? "email"
                : "phone number"
            } already exists (${existing.leadCode} - ${existing.fullName}).`,
            duplicateLeadId: existing.id,
          },
          { status: 409 }
        );
      }
    }

    const isAdminUser =
      user.role === "SUPER_ADMIN" ||
      user.role === "ADMIN" ||
      user.role === "SALES_MANAGER";

    if (user.role === "MARKETING" && assignedSalesRepId) {
      return NextResponse.json(
        { error: "Access denied: Only Administrators can assign or distribute leads to sales representatives." },
        { status: 403 }
      );
    }

    // Determine assigned sales representative by role:
    // - Sales Rep always gets assigned to self
    // - Admin can explicitly pick a Sales Rep, leave UNASSIGNED, or fallback to round-robin
    // - Marketing creates Unassigned leads queued for Admin distribution
    let effectiveAssigneeId: string | null = null;
    if (user.role === "SALES_REPRESENTATIVE") {
      effectiveAssigneeId = user.id;
    } else if (isAdminUser) {
      if (assignedSalesRepId === "UNASSIGNED") {
        effectiveAssigneeId = null;
      } else if (assignedSalesRepId) {
        effectiveAssigneeId = assignedSalesRepId;
      } else {
        const nextRep = await prisma.user.findFirst({
          where: { role: "SALES_REPRESENTATIVE", isActive: true },
          orderBy: { assignedLeads: { _count: "asc" } },
        });
        effectiveAssigneeId = nextRep?.id || null;
      }
    }

    // Generate collision-safe Lead Code: LK-LD-YYYY-XXXX
    const year = new Date().getFullYear();
    const prefix = `LK-LD-${year}-`;
    const latestLead = await prisma.lead.findFirst({
      where: { leadCode: { startsWith: prefix } },
      orderBy: { leadCode: "desc" },
      select: { leadCode: true },
    });
    const lastNum = latestLead ? parseInt(latestLead.leadCode.slice(prefix.length), 10) || 0 : 0;
    const leadCode = `${prefix}${String(lastNum + 1).padStart(4, "0")}`;

    const lead = await prisma.lead.create({
      data: {
        leadCode,
        fullName: cleanName,
        email: cleanEmail,
        phoneNumber: cleanPhone,
        whatsappNumber: whatsappNumber?.trim() || null,
        city: city || null,
        state: state || "Karnataka",
        country: country || "India",
        designation: designation?.trim() || null,
        linkedinUrl: linkedinUrl?.trim() || null,
        interestedCourseId: interestedCourseId || null,
        leadSource: (leadSource as LeadSource) || LeadSource.WEBSITE,
        campaign: campaign || null,
        assignedSalesRepId: effectiveAssigneeId,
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
