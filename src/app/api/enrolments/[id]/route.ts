import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { LearnerStatus, CertificateEligibility } from "@prisma/client";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      learningStatus,
      progressPercentage,
      attendancePercentage,
      mockExamScore,
      batchId,
      certificateEligibility,
    } = body;

    const updateData: any = {};
    if (learningStatus !== undefined) updateData.learningStatus = learningStatus as LearnerStatus;
    if (progressPercentage !== undefined) updateData.progressPercentage = parseFloat(progressPercentage);
    if (attendancePercentage !== undefined) updateData.attendancePercentage = parseFloat(attendancePercentage);
    if (mockExamScore !== undefined) updateData.mockExamScore = parseFloat(mockExamScore);
    if (batchId !== undefined) updateData.batchId = batchId;

    if (learningStatus === "COMPLETED") {
      updateData.completionDate = new Date();
      updateData.progressPercentage = 100;
      updateData.certificateEligibility = CertificateEligibility.ELIGIBLE;
    } else if (certificateEligibility !== undefined) {
      updateData.certificateEligibility = certificateEligibility as CertificateEligibility;
    }

    const updated = await prisma.enrolment.update({
      where: { id: params.id },
      data: updateData,
      include: { learner: true, course: true, batch: true },
    });

    return NextResponse.json({ success: true, enrolment: updated });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to update enrolment: " + error.message },
      { status: 500 }
    );
  }
}
