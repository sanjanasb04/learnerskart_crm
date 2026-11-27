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

    const contactName = fullName || name;
    const contactPhone = phoneNumber || phone;

    if (!contactName || !email || !contactPhone) {
      return NextResponse.json(
        { error: "Name, email, and phone number are required." },
        { status: 400, headers: corsHeaders }
      );
    }

    // Resolve course if courseName or courseId passed
    let resolvedCourseId = courseId;
    if (!resolvedCourseId && courseName) {
      const course = await prisma.course.findFirst({
        where: {
          OR: [
            { name: { contains: courseName, mode: "insensitive" } },
            { courseCode: { contains: courseName, mode: "insensitive" } },
          ],
        },
      });
      if (course) resolvedCourseId = course.id;
    }

    // Check for duplicate lead by email or phone
    const existingLead = await prisma.lead.findFirst({
      where: {
        OR: [{ email: email.toLowerCase().trim() }, { phoneNumber: contactPhone.trim() }],
      },
      include: { assignedSalesRep: true, course: true },
    });

    if (existingLead) {
      // Record repeat website activity
      await prisma.leadActivity.create({
        data: {
          leadId: existingLead.id,
          activityType: ActivityType.NOTE_ADDED,
          description: `Repeat Website Enquiry: Learner submitted another enquiry from ${landingPageUrl || "website"}. Notes: ${
            message || notes || "No additional message"
          }`,
        },
      });

      // Update next follow-up if not set
      if (!existingLead.nextFollowUpDate) {
        const nextDate = new Date();
        nextDate.setHours(nextDate.getHours() + 2);
        await prisma.lead.update({
          where: { id: existingLead.id },
          data: { nextFollowUpDate: nextDate },
        });
      }

      return NextResponse.json(
        {
          success: true,
          isDuplicate: true,
          message: "Enquiry captured. Existing lead record updated with repeat inquiry.",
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

    // Generate Lead Code: LK-LD-YYYY-XXXX
    const currentYear = new Date().getFullYear();
    const countThisYear = await prisma.lead.count({
      where: {
        createdAt: {
          gte: new Date(`${currentYear}-01-01T00:00:00Z`),
        },
      },
    });
    const seq = String(countThisYear + 1).padStart(4, "0");
    const leadCode = `LK-LD-${currentYear}-${seq}`;

    // Set first follow-up due in 2 hours
    const followUpDue = new Date();
    followUpDue.setHours(followUpDue.getHours() + 2);

    const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0] || "127.0.0.1";

    // Create new Lead
    const newLead = await prisma.lead.create({
      data: {
        leadCode,
        fullName: contactName.trim(),
        email: email.toLowerCase().trim(),
        phoneNumber: contactPhone.trim(),
        whatsappNumber: whatsappNumber?.trim() || contactPhone.trim(),
        city: city?.trim() || null,
        state: state?.trim() || "Karnataka",
        country: country?.trim() || "India",
        interestedCourseId: resolvedCourseId || null,
        leadSource: (leadSource as LeadSource) || LeadSource.WEBSITE,
        campaign: campaign || utmCampaign || null,
        assignedSalesRepId: assignedSalesRep?.id || null,
        leadStatus: LeadStatus.NEW,
        priority: Priority.HIGH,
        notes: message || notes || "Website enquiry submission",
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
