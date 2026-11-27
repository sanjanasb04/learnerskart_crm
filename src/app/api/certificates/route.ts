import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { CertificateType, CertificateStatus } from "@prisma/client";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");

    const where: any = {};
    if (type) where.certificateType = type as CertificateType;

    const certificates = await prisma.certificate.findMany({
      where,
      include: {
        learner: true,
        course: true,
        enrolment: true,
        verifiedBy: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    const internalCount = certificates.filter(
      (c) => c.certificateType === "LEARNERSKART_COMPLETION"
    ).length;
    const externalCount = certificates.filter(
      (c) => c.certificateType === "EXTERNAL_CERTIFICATION"
    ).length;

    return NextResponse.json({
      certificates,
      stats: {
        totalCertificates: certificates.length,
        internalCount,
        externalCount,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch certificates" },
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
    const {
      learnerId,
      courseId,
      enrolmentId,
      certificateType,
      issuingOrganization,
      certificateName,
      completionDate,
      externalExamDate,
      externalScore,
      externalCertificateNumber,
      pdusEarned,
      verificationNotes,
    } = body;

    if (!learnerId || !courseId || !completionDate) {
      return NextResponse.json(
        { error: "Learner ID, Course ID, and Completion Date are required" },
        { status: 400 }
      );
    }

    const count = await prisma.certificate.count();
    const year = new Date().getFullYear();
    const certificateCode = `LK-CRT-${year}-${String(count + 1).padStart(4, "0")}`;

    const isInternal = certificateType === "LEARNERSKART_COMPLETION";
    const certNumber = isInternal ? certificateCode : externalCertificateNumber || certificateCode;
    const verUrl = `${process.env.APP_URL || "http://localhost:3000"}/certificates/verify/${certNumber}`;

    const certificate = await prisma.certificate.create({
      data: {
        certificateCode,
        learnerId,
        courseId,
        enrolmentId: enrolmentId || null,
        certificateType: (certificateType as CertificateType) || CertificateType.LEARNERSKART_COMPLETION,
        issuingOrganization: issuingOrganization || (isInternal ? "LearnersKart EdTech" : "PMI"),
        certificateName: certificateName || (isInternal ? "LearnersKart Course Completion Certificate" : "Official Certification"),
        completionDate: new Date(completionDate),
        issueDate: new Date(),
        certificateNumber: certNumber,
        certificateStatus: isInternal ? CertificateStatus.ISSUED : CertificateStatus.VERIFIED,
        verificationUrl: verUrl,
        pdusEarned: pdusEarned ? parseInt(pdusEarned) : 35,
        externalExamDate: externalExamDate ? new Date(externalExamDate) : null,
        externalScore: externalScore || null,
        verifiedById: user.id,
        verificationNotes: verificationNotes || null,
      },
      include: { learner: true, course: true },
    });

    if (enrolmentId) {
      await prisma.enrolment.update({
        where: { id: enrolmentId },
        data: { certificateEligibility: "ISSUED" },
      });
    }

    return NextResponse.json({ success: true, certificate }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to issue/verify certificate" },
      { status: 500 }
    );
  }
}
