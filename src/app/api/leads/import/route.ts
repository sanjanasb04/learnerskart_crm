import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { LeadSource, Priority, LeadStatus } from "@prisma/client";

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { rows } = await req.json();
    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json(
        { error: "No records found in import payload" },
        { status: 400 }
      );
    }

    const results = {
      imported: 0,
      skippedDuplicates: 0,
      errors: [] as string[],
    };

    const year = new Date().getFullYear();
    let currentCount = await prisma.lead.count();

    for (const row of rows) {
      try {
        const fullName = row.fullName || row["Full Name"] || row.name;
        const email = (row.email || row.Email || "").toLowerCase().trim();
        const phoneNumber = String(row.phoneNumber || row["Phone Number"] || row.phone || "").trim();

        if (!fullName || !email || !phoneNumber) {
          results.errors.push(`Row missing name/email/phone: ${JSON.stringify(row)}`);
          continue;
        }

        // Duplicate Check
        const existing = await prisma.lead.findFirst({
          where: {
            OR: [{ email }, { phoneNumber }],
          },
        });

        if (existing) {
          results.skippedDuplicates++;
          continue;
        }

        currentCount++;
        const leadCode = `LK-LD-${year}-${String(currentCount).padStart(4, "0")}`;

        await prisma.lead.create({
          data: {
            leadCode,
            fullName,
            email,
            phoneNumber,
            city: row.city || row.City || null,
            state: row.state || row.State || "Karnataka",
            country: row.country || row.Country || "India",
            leadSource: LeadSource.WEBSITE,
            priority: Priority.MEDIUM,
            leadStatus: LeadStatus.NEW,
            assignedSalesRepId: user.id,
            createdById: user.id,
            consentObtained: true,
            activities: {
              create: {
                actorId: user.id,
                activityType: "LEAD_CREATED",
                description: `Bulk imported by ${user.name}`,
              },
            },
          },
        });

        results.imported++;
      } catch (err: any) {
        results.errors.push(err.message);
      }
    }

    return NextResponse.json({ success: true, ...results });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Bulk import failed: " + error.message },
      { status: 500 }
    );
  }
}
