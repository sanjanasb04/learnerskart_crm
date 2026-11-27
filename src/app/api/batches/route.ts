import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { BatchStatus, TrainingMode } from "@prisma/client";

export async function GET() {
  try {
    const batches = await prisma.batch.findMany({
      include: {
        course: { select: { id: true, name: true, courseCode: true, category: true } },
        trainer: { select: { id: true, name: true, email: true, phone: true } },
        enrolments: {
          include: { learner: { select: { id: true, fullName: true, email: true, phoneNumber: true } } },
        },
      },
      orderBy: { startDate: "asc" },
    });

    return NextResponse.json({ batches });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch batches" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "SUPER_ADMIN" && user.role !== "ADMIN" && user.role !== "SALES_MANAGER")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await req.json();
    const {
      name,
      courseId,
      trainerId,
      startDate,
      endDate,
      scheduleDetails,
      trainingMode,
      seatCapacity,
      meetingLink,
    } = body;

    if (!name || !courseId || !startDate || !endDate) {
      return NextResponse.json(
        { error: "Batch name, course, start date, and end date are required" },
        { status: 400 }
      );
    }

    const count = await prisma.batch.count();
    const year = new Date().getFullYear();
    const batchCode = `LK-BAT-${year}-${String(count + 1).padStart(3, "0")}`;

    const batch = await prisma.batch.create({
      data: {
        batchCode,
        name: name.trim(),
        courseId,
        trainerId: trainerId || null,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        scheduleDetails: scheduleDetails || "Sat & Sun 10:00 AM - 02:00 PM IST",
        trainingMode: (trainingMode as TrainingMode) || TrainingMode.LIVE_ONLINE,
        seatCapacity: seatCapacity ? parseInt(seatCapacity) : 25,
        status: BatchStatus.UPCOMING,
        meetingLink: meetingLink || null,
      },
      include: { course: true, trainer: true },
    });

    return NextResponse.json({ success: true, batch }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to create batch" },
      { status: 500 }
    );
  }
}
