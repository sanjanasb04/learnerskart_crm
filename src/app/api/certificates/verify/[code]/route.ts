import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: { code: string } }
) {
  try {
    const certificate = await prisma.certificate.findFirst({
      where: {
        OR: [
          { certificateCode: params.code },
          { certificateNumber: params.code },
        ],
      },
      include: {
        learner: { select: { fullName: true, learnerCode: true } },
        course: { select: { name: true, courseCode: true, certificationProvider: true } },
      },
    });

    if (!certificate) {
      return NextResponse.json(
        { verified: false, error: "Invalid certificate reference" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      verified: true,
      certificateCode: certificate.certificateCode,
      certificateNumber: certificate.certificateNumber,
      certificateName: certificate.certificateName,
      issuingOrganization: certificate.issuingOrganization,
      learnerName: certificate.learner.fullName,
      courseName: certificate.course.name,
      completionDate: certificate.completionDate,
      issueDate: certificate.issueDate,
      status: certificate.certificateStatus,
      type: certificate.certificateType,
      pdusEarned: certificate.pdusEarned,
      verifiedAt: new Date(),
    });
  } catch (error: any) {
    return NextResponse.json(
      { verified: false, error: "Verification server error" },
      { status: 500 }
    );
  }
}
