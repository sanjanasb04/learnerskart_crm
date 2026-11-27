import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { DealStage } from "@prisma/client";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const stage = searchParams.get("stage");
    const repId = searchParams.get("repId");

    const where: any = {};
    if (user.role === "SALES_REPRESENTATIVE") {
      where.assignedRepId = user.id;
    } else if (repId) {
      where.assignedRepId = repId;
    }

    if (stage) where.stage = stage as DealStage;

    const deals = await prisma.deal.findMany({
      where,
      include: {
        contact: true,
        course: true,
        batch: true,
        assignedRep: { select: { id: true, name: true, email: true } },
        enrolment: true,
      },
      orderBy: { createdAt: "desc" },
    });

    // Calculate pipeline stage totals
    const stageSummary: Record<string, { count: number; value: number }> = {
      QUALIFIED: { count: 0, value: 0 },
      COUNSELLING_DONE: { count: 0, value: 0 },
      QUOTE_SENT: { count: 0, value: 0 },
      PAYMENT_PENDING: { count: 0, value: 0 },
      WON: { count: 0, value: 0 },
      LOST: { count: 0, value: 0 },
    };

    let totalPipelineValue = 0;
    deals.forEach((d) => {
      const val = Number(d.dealValue) || 0;
      if (stageSummary[d.stage]) {
        stageSummary[d.stage].count++;
        stageSummary[d.stage].value += val;
      }
      if (d.stage !== "LOST") {
        totalPipelineValue += val;
      }
    });

    return NextResponse.json({
      deals,
      stageSummary,
      totalPipelineValue,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch deals" },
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
    const { title, contactId, courseId, batchId, assignedRepId, stage, dealValue, expectedCloseDate, notes } = body;

    if (!title || !contactId || !courseId) {
      return NextResponse.json(
        { error: "Title, Contact, and Course are required" },
        { status: 400 }
      );
    }

    const count = await prisma.deal.count();
    const year = new Date().getFullYear();
    const dealCode = `LK-DL-${year}-${String(count + 1).padStart(4, "0")}`;

    const deal = await prisma.deal.create({
      data: {
        dealCode,
        title,
        contactId,
        courseId,
        batchId: batchId || null,
        assignedRepId: assignedRepId || user.id,
        stage: (stage as DealStage) || DealStage.QUALIFIED,
        dealValue: dealValue ? parseFloat(dealValue) : 15000,
        expectedCloseDate: expectedCloseDate ? new Date(expectedCloseDate) : null,
        notes: notes || null,
      },
      include: {
        contact: true,
        course: true,
      },
    });

    return NextResponse.json({ success: true, deal }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to create deal" },
      { status: 500 }
    );
  }
}
