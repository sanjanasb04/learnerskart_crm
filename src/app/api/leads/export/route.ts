import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const where: any = {};
    if (user.role === "SALES_REPRESENTATIVE") {
      where.assignedSalesRepId = user.id;
      where.leadStatus = { notIn: ["LOST", "NOT_INTERESTED"] };
    }

    const leads = await prisma.lead.findMany({
      where,
      include: {
        course: { select: { name: true, courseCode: true } },
        assignedSalesRep: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    const headers = [
      "Lead Code",
      "Full Name",
      "Email",
      "Phone Number",
      "WhatsApp Number",
      "Designation",
      "LinkedIn URL",
      "City",
      "State",
      "Country",
      "Course Code",
      "Course Name",
      "Lead Source",
      "Campaign",
      "Lead Status",
      "Priority",
      "Assigned Sales Rep",
      "Expected Revenue (INR)",
      "Created At",
    ];

    const rows = leads.map((l) => [
      `"${l.leadCode}"`,
      `"${l.fullName.replace(/"/g, '""')}"`,
      `"${l.email}"`,
      `"${l.phoneNumber}"`,
      `"${l.whatsappNumber || ""}"`,
      `"${(l.designation || "").replace(/"/g, '""')}"`,
      `"${(l.linkedinUrl || "").replace(/"/g, '""')}"`,
      `"${l.city || ""}"`,
      `"${l.state || ""}"`,
      `"${l.country}"`,
      `"${l.course?.courseCode || ""}"`,
      `"${(l.course?.name || "").replace(/"/g, '""')}"`,
      `"${l.leadSource}"`,
      `"${l.campaign || ""}"`,
      `"${l.leadStatus}"`,
      `"${l.priority}"`,
      `"${l.assignedSalesRep?.name || ""}"`,
      `"${l.expectedRevenue || 0}"`,
      `"${new Date(l.createdAt).toISOString()}"`,
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    return new Response(csvContent, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="learnerskart_leads_${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to export leads" },
      { status: 500 }
    );
  }
}
