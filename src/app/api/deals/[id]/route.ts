import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { DealStage, LearnerStatus, CertificateEligibility, PaymentStatus, GstType } from "@prisma/client";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const deal = await prisma.deal.findUnique({
      where: { id: params.id },
      include: { contact: true, course: true, batch: true, enrolment: true },
    });

    if (!deal) {
      return NextResponse.json({ error: "Deal not found" }, { status: 404 });
    }

    const body = await req.json();
    const updateData: any = {};

    if (body.title !== undefined) updateData.title = body.title;
    if (body.dealValue !== undefined) updateData.dealValue = parseFloat(body.dealValue);
    if (body.batchId !== undefined) updateData.batchId = body.batchId;
    if (body.assignedRepId !== undefined) updateData.assignedRepId = body.assignedRepId;
    if (body.lossReason !== undefined) updateData.lossReason = body.lossReason;
    if (body.notes !== undefined) updateData.notes = body.notes;

    const isTransitioningToWon =
      body.stage === DealStage.WON && deal.stage !== DealStage.WON;

    if (body.stage !== undefined) {
      updateData.stage = body.stage as DealStage;
    }

    const updatedDeal = await prisma.deal.update({
      where: { id: params.id },
      data: updateData,
      include: { contact: true, course: true, batch: true },
    });

    // Automated Trigger: A WON deal creates a Learner (if missing) + Enrolment!
    if (isTransitioningToWon && !deal.enrolment) {
      const year = new Date().getFullYear();

      // 1. Get or Create Learner
      let learner = await prisma.learner.findFirst({
        where: {
          OR: [
            { contactId: deal.contactId },
            { email: deal.contact.email },
            { phoneNumber: deal.contact.phoneNumber },
          ],
        },
      });

      if (!learner) {
        const learnerCount = await prisma.learner.count();
        const learnerCode = `LK-LRN-${year}-${String(learnerCount + 1).padStart(4, "0")}`;

        learner = await prisma.learner.create({
          data: {
            learnerCode,
            contactId: deal.contactId,
            fullName: deal.contact.fullName,
            email: deal.contact.email,
            phoneNumber: deal.contact.phoneNumber,
            whatsappNumber: deal.contact.whatsappNumber,
            city: deal.contact.city,
            state: deal.contact.state,
            country: deal.contact.country,
            assignedCounsellorId: user.id,
            internalNotes: `Converted from Won Deal ${deal.dealCode}`,
          },
        });
      }

      // 2. Create Enrolment
      const enrolmentCount = await prisma.enrolment.count();
      const enrolmentCode = `LK-ENR-${year}-${String(enrolmentCount + 1).padStart(4, "0")}`;

      const enrolment = await prisma.enrolment.create({
        data: {
          enrolmentCode,
          learnerId: learner.id,
          courseId: deal.courseId,
          batchId: deal.batchId || null,
          dealId: deal.id,
          enrolmentDate: new Date(),
          learningStatus: LearnerStatus.ENROLLED,
          progressPercentage: 0,
          attendancePercentage: 0,
          certificateEligibility: CertificateEligibility.NOT_ELIGIBLE,
        },
      });

      // 3. Update Batch seats filled if batch assigned
      if (deal.batchId) {
        await prisma.batch.update({
          where: { id: deal.batchId },
          data: { seatsFilled: { increment: 1 } },
        });
      }

      // 4. Create Initial Payment Record & Invoice Stub
      const payCount = await prisma.payment.count();
      const paymentCode = `LK-PAY-${year}-${String(payCount + 1).padStart(4, "0")}`;
      const invoiceNumber = `LK-INV-${year}-${String(payCount + 1).padStart(4, "0")}`;
      const fee = Number(deal.dealValue);
      const isKarnataka = deal.contact.state?.toLowerCase() === "karnataka";
      const gstType = isKarnataka ? GstType.CGST_SGST : GstType.IGST;

      // Base amount calculation (assuming fee is tax inclusive 18% GST)
      const taxable = Math.round((fee / 1.18) * 100) / 100;
      const totalTax = Math.round((fee - taxable) * 100) / 100;
      const cgst = isKarnataka ? Math.round((totalTax / 2) * 100) / 100 : 0;
      const sgst = isKarnataka ? Math.round((totalTax / 2) * 100) / 100 : 0;
      const igst = !isKarnataka ? totalTax : 0;

      await prisma.payment.create({
        data: {
          paymentCode,
          invoiceNumber,
          learnerId: learner.id,
          enrolmentId: enrolment.id,
          dealId: deal.id,
          totalCourseFee: fee,
          discountAmount: 0,
          taxableAmount: taxable,
          gstType,
          cgstRate: isKarnataka ? 9.0 : 0,
          cgstAmount: cgst,
          sgstRate: isKarnataka ? 9.0 : 0,
          sgstAmount: sgst,
          igstRate: !isKarnataka ? 18.0 : 0,
          igstAmount: igst,
          totalAmountPayable: fee,
          amountPaid: fee, // Initial paid in full upon won deal
          balanceRemaining: 0,
          paymentDate: new Date(),
          paymentStatus: PaymentStatus.PAID,
          billingName: deal.contact.fullName,
          billingEmail: deal.contact.email,
          billingPhone: deal.contact.phoneNumber,
          billingAddress: deal.contact.city || "Bengaluru",
          billingState: deal.contact.state || "Karnataka",
          recordedById: user.id,
        },
      });

      return NextResponse.json({
        success: true,
        deal: updatedDeal,
        autoCreatedEnrolment: enrolmentCode,
        autoCreatedLearner: learner.learnerCode,
      });
    }

    return NextResponse.json({ success: true, deal: updatedDeal });
  } catch (error: any) {
    console.error("Deal update error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update deal" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "SUPER_ADMIN" && user.role !== "ADMIN")) {
      return NextResponse.json(
        { error: "Only administrators can delete deals" },
        { status: 403 }
      );
    }

    await prisma.deal.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to delete deal" },
      { status: 500 }
    );
  }
}
