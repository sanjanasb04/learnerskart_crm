import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { LearnerStatus, CertificateEligibility } from "@prisma/client";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const courseId = searchParams.get("courseId");

    const where: any = {};
    if (status) where.learningStatus = status as LearnerStatus;
    if (courseId) where.courseId = courseId;

    const enrolments = await prisma.enrolment.findMany({
      where,
      include: {
        learner: true,
        course: true,
        batch: { include: { trainer: true } },
        certificates: true,
        payments: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ enrolments });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch enrolments" },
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
    const { learnerId, courseId, batchId } = body;

    if (!learnerId || !courseId) {
      return NextResponse.json(
        { error: "Learner ID and Course ID are required" },
        { status: 400 }
      );
    }

    const count = await prisma.enrolment.count();
    const year = new Date().getFullYear();
    const enrolmentCode = `LK-ENR-${year}-${String(count + 1).padStart(4, "0")}`;

    const enrolment = await prisma.enrolment.create({
      data: {
        enrolmentCode,
        learnerId,
        courseId,
        batchId: batchId || null,
        enrolmentDate: new Date(),
        learningStatus: LearnerStatus.ENROLLED,
        progressPercentage: 0,
        attendancePercentage: 0,
      },
      include: { learner: true, course: true, batch: true },
    });

    if (batchId) {
      await prisma.batch.update({
        where: { id: batchId },
        data: { seatsFilled: { increment: 1 } },
      });
    }

    return NextResponse.json({ success: true, enrolment }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to create enrolment" },
      { status: 500 }
    );
  }
}
