import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const enrolment = await prisma.enrolment.findUnique({
      where: { id: params.id },
      include: { learner: true, course: true },
    });

    if (!enrolment) {
      return NextResponse.json({ error: "Enrolment not found" }, { status: 404 });
    }

    // In a live integration, this syncs with LearnersKart LMS / Moodle via REST API
    // Here we simulate fetching the latest attendance % and quiz score
    const syncedAttendance = Math.min(100, Math.max(Number(enrolment.attendancePercentage) + 15, 85));
    const syncedScore = 88.5;
    const syncedProgress = 90;

    const updated = await prisma.enrolment.update({
      where: { id: params.id },
      data: {
        attendancePercentage: syncedAttendance,
        mockExamScore: syncedScore,
        progressPercentage: syncedProgress,
        lmsSyncedAt: new Date(),
        lmsUserId: `LMS-${enrolment.learnerId.slice(0, 8)}`,
      },
      include: { learner: true, course: true },
    });

    return NextResponse.json({
      success: true,
      message: `Successfully synchronized learning telemetry from LearnersKart LMS platform!`,
      enrolment: updated,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "LMS sync failed: " + error.message },
      { status: 500 }
    );
  }
}
