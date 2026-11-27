import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { TrainingMode } from "@prisma/client";

export async function GET() {
  try {
    const courses = await prisma.course.findMany({
      include: {
        _count: {
          select: {
            leads: true,
            deals: true,
            enrolments: true,
            batches: true,
            certificates: true,
          },
        },
        enrolments: {
          select: {
            learningStatus: true,
            payments: { select: { amountPaid: true } },
          },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    const coursesWithMetrics = courses.map((c) => {
      let totalRevenue = 0;
      let activeLearners = 0;
      let completedLearners = 0;

      c.enrolments.forEach((e) => {
        if (e.learningStatus === "IN_PROGRESS" || e.learningStatus === "ENROLLED") {
          activeLearners++;
        }
        if (e.learningStatus === "COMPLETED") {
          completedLearners++;
        }
        e.payments?.forEach((p) => {
          totalRevenue += Number(p.amountPaid || 0);
        });
      });

      return {
        id: c.id,
        courseCode: c.courseCode,
        name: c.name,
        category: c.category,
        certificationProvider: c.certificationProvider,
        description: c.description,
        curriculumSummary: c.curriculumSummary,
        durationHours: c.durationHours,
        trainingMode: c.trainingMode,
        basePrice: Number(c.basePrice),
        discountAmount: Number(c.discountAmount),
        pdusAwarded: c.pdusAwarded,
        isActive: c.isActive,
        courseUrl: c.courseUrl,
        leadsCount: c._count.leads,
        dealsCount: c._count.deals,
        enrolmentsCount: c._count.enrolments,
        batchesCount: c._count.batches,
        certificatesCount: c._count.certificates,
        activeLearners,
        completedLearners,
        totalRevenue,
      };
    });

    return NextResponse.json({ courses: coursesWithMetrics });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch courses" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "SUPER_ADMIN" && user.role !== "ADMIN")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await req.json();
    const {
      courseCode,
      name,
      category,
      certificationProvider,
      description,
      curriculumSummary,
      durationHours,
      trainingMode,
      basePrice,
      discountAmount,
      pdusAwarded,
      courseUrl,
    } = body;

    if (!courseCode || !name || !basePrice) {
      return NextResponse.json(
        { error: "Course code, name, and base price are required" },
        { status: 400 }
      );
    }

    const course = await prisma.course.create({
      data: {
        courseCode: courseCode.trim().toUpperCase(),
        name: name.trim(),
        category: category || "Project Management",
        certificationProvider: certificationProvider || "PMI",
        description: description || name,
        curriculumSummary: curriculumSummary || null,
        durationHours: durationHours ? parseInt(durationHours) : 35,
        trainingMode: (trainingMode as TrainingMode) || TrainingMode.LIVE_ONLINE,
        basePrice: parseFloat(basePrice),
        discountAmount: discountAmount ? parseFloat(discountAmount) : 0,
        pdusAwarded: pdusAwarded ? parseInt(pdusAwarded) : 35,
        courseUrl: courseUrl || null,
      },
    });

    return NextResponse.json({ success: true, course }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to create course" },
      { status: 500 }
    );
  }
}
