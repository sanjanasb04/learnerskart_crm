import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { LeadSource, LeadStatus, Priority, ActivityType, FollowUpType, FollowUpStatus } from "@prisma/client";

// CORS headers for website embedding
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Requested-With",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      fullName,
      name,
      email,
      phoneNumber,
      phone,
      whatsappNumber,
      city,
      state = "Karnataka",
      country = "India",
      courseId,
      courseName,
      leadSource = LeadSource.WEBSITE,
      campaign,
      utmSource,
      utmMedium,
      utmCampaign,
      utmTerm,
      utmContent,
      landingPageUrl,
      notes,
      message,
      consentObtained = true,
      consentPurpose = "DPDP Act 2023 consent: Contact regarding course enquiry & counselling",
    } = body;

    const cleanEmail = typeof email === "string" ? email.toLowerCase().trim() : "";
    const contactName = (fullName || name || (cleanEmail ? cleanEmail.split("@")[0] : "")).trim();
    const rawPhone = (phoneNumber || phone || "").toString().trim();
    const contactPhone = rawPhone || "Not provided";

    if (!contactName || !cleanEmail) {
      return NextResponse.json(
        { error: "Name and email are required." },
        { status: 400, headers: corsHeaders }
      );
    }

    // Resolve course if courseName or courseId passed
    let resolvedCourseId = courseId;
    if (!resolvedCourseId && courseName) {
      const course = await prisma.course.findFirst({
        where: {
          OR: [
            { name: { contains: courseName } },
            { courseCode: { contains: courseName } },
          ],
        },
      });
      if (course) resolvedCourseId = course.id;
    }

    // Deduplicate strictly by email so distinct users/emails sharing a phone number create separate leads
    const existingLead = await prisma.lead.findFirst({
      where: {
        email: cleanEmail,
      },
      include: { assignedSalesRep: true, course: true },
    });

    if (existingLead) {
      const activityDetail = [
        courseName ? `Course/Topic: ${courseName}` : null,
        landingPageUrl ? `Page: ${landingPageUrl}` : null,
        message || notes ? `Notes: ${message || notes}` : null,
      ]
        .filter(Boolean)
        .join(" | ");

      // Record repeat website activity
      await prisma.leadActivity.create({
        data: {
          leadId: existingLead.id,
          activityType: ActivityType.NOTE_ADDED,
          description: `Website Activity: ${activityDetail || "Repeat website interaction"}`,
        },
      });

      const updateData: any = {};
      if (!existingLead.nextFollowUpDate) {
        const nextDate = new Date();
        nextDate.setHours(nextDate.getHours() + 2);
        updateData.nextFollowUpDate = nextDate;
      }
      if (
        rawPhone &&
        (!existingLead.phoneNumber || existingLead.phoneNumber === "Not provided")
      ) {
        updateData.phoneNumber = rawPhone;
        if (!existingLead.whatsappNumber || existingLead.whatsappNumber === "Not provided") {
          updateData.whatsappNumber = whatsappNumber?.trim() || rawPhone;
        }
      }
      if (!existingLead.interestedCourseId && resolvedCourseId) {
        updateData.interestedCourseId = resolvedCourseId;
      }

      if (Object.keys(updateData).length > 0) {
        await prisma.lead.update({
          where: { id: existingLead.id },
          data: updateData,
        });
      }

      return NextResponse.json(
        {
          success: true,
          isDuplicate: true,
          message: "Enquiry captured. Existing lead record updated with website activity.",
          leadId: existingLead.id,
          leadCode: existingLead.leadCode,
          assignedTo: existingLead.assignedSalesRep?.name || "Unassigned",
        },
        { status: 200, headers: corsHeaders }
      );
    }

    // Round-robin or available Sales Representative assignment
    const salesReps = await prisma.user.findMany({
      where: { role: "SALES_REPRESENTATIVE", isActive: true },
      include: {
        _count: {
          select: { assignedLeads: true },
        },
      },
      orderBy: {
        assignedLeads: { _count: "asc" },
      },
    });

    let assignedSalesRep: any = salesReps.length > 0 ? salesReps[0] : null;
    if (!assignedSalesRep) {
      assignedSalesRep = await prisma.user.findFirst({ where: { isActive: true } });
    }

    // Generate unique Lead Code: LK-LD-YYYY-XXXX (safe even after deletions)
    const currentYear = new Date().getFullYear();
    const prefix = `LK-LD-${currentYear}-`;
    const latestLead = await prisma.lead.findFirst({
      where: { leadCode: { startsWith: prefix } },
      orderBy: { leadCode: "desc" },
      select: { leadCode: true },
    });
    const lastNum = latestLead ? parseInt(latestLead.leadCode.slice(prefix.length), 10) || 0 : 0;
    const seq = String(lastNum + 1).padStart(4, "0");
    const leadCode = `${prefix}${seq}`;

    // Set first follow-up due in 2 hours
    const followUpDue = new Date();
    followUpDue.setHours(followUpDue.getHours() + 2);

    const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0] || "127.0.0.1";

    // Create new Lead
    const newLead = await prisma.lead.create({
      data: {
        leadCode,
        fullName: contactName,
        email: cleanEmail,
        phoneNumber: contactPhone,
        whatsappNumber: whatsappNumber?.trim() || (rawPhone || null),
        city: city?.trim() || null,
        state: state?.trim() || "Karnataka",
        country: country?.trim() || "India",
        interestedCourseId: resolvedCourseId || null,
        leadSource: (leadSource as LeadSource) || LeadSource.WEBSITE,
        campaign: campaign || utmCampaign || null,
        assignedSalesRepId: assignedSalesRep?.id || null,
        leadStatus: LeadStatus.NEW,
        priority: Priority.HIGH,
        notes: message || notes || (courseName ? `Website interest: ${courseName}` : "Website enquiry submission"),
        nextFollowUpDate: followUpDue,
        utmSource: utmSource || null,
        utmMedium: utmMedium || null,
        utmCampaign: utmCampaign || null,
        utmTerm: utmTerm || null,
        utmContent: utmContent || null,
        landingPageUrl: landingPageUrl || "https://www.learnerskart.com/",
        consentObtained: Boolean(consentObtained),
        consentTimestamp: new Date(),
        consentPurpose,
        ipAddress: clientIp,
      },
      include: {
        course: true,
        assignedSalesRep: true,
      },
    });

    // Create automatic first follow-up task
    if (assignedSalesRep?.id) {
      await prisma.followUp.create({
        data: {
          leadId: newLead.id,
          assignedToId: assignedSalesRep.id,
          scheduledDate: followUpDue,
          type: FollowUpType.CALL,
          status: FollowUpStatus.PENDING,
          title: `Initial counselling call with ${contactName}`,
          completionNotes: `Enquiry from ${landingPageUrl || "website"} for ${
            newLead.course?.name || "course"
          }. DPDP consent verified.`,
        },
      });
    }

    // Create lead activity
    await prisma.leadActivity.create({
      data: {
        leadId: newLead.id,
        activityType: ActivityType.LEAD_CREATED,
        description: `Website Enquiry Captured: Lead registered from website form. Assigned to ${
          assignedSalesRep?.name || "Unassigned"
        }. Initial follow-up scheduled.`,
      },
    });

    return NextResponse.json(
      {
        success: true,
        isDuplicate: false,
        message: "Website lead successfully created and assigned.",
        lead: {
          id: newLead.id,
          leadCode: newLead.leadCode,
          fullName: newLead.fullName,
          course: newLead.course?.name || null,
          assignedTo: newLead.assignedSalesRep?.name || "Unassigned",
          nextFollowUp: followUpDue.toISOString(),
        },
      },
      { status: 201, headers: corsHeaders }
    );
  } catch (error: any) {
    console.error("Lead capture error:", error);
    return NextResponse.json(
      { error: "Failed to process lead capture", details: error.message },
      { status: 500, headers: corsHeaders }
    );
  }
}
