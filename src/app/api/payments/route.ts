import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { GstType, PaymentMethod, PaymentStatus } from "@prisma/client";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payments = await prisma.payment.findMany({
      include: {
        learner: { select: { id: true, learnerCode: true, fullName: true, email: true, phoneNumber: true } },
        enrolment: { include: { course: true } },
        recordedBy: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    let totalCollected = 0;
    let totalOutstanding = 0;
    let totalTaxCollected = 0;
    const courseRevenueMap: Record<string, { courseName: string; revenue: number }> = {};

    payments.forEach((p) => {
      const paid = Number(p.amountPaid || 0);
      const balance = Number(p.balanceRemaining || 0);
      const tax = Number(p.cgstAmount || 0) + Number(p.sgstAmount || 0) + Number(p.igstAmount || 0);

      totalCollected += paid;
      totalOutstanding += balance;
      totalTaxCollected += tax;

      const cName = p.enrolment?.course?.name || "General Certification";
      if (!courseRevenueMap[cName]) {
        courseRevenueMap[cName] = { courseName: cName, revenue: 0 };
      }
      courseRevenueMap[cName].revenue += paid;
    });

    return NextResponse.json({
      payments,
      stats: {
        totalCollected,
        totalOutstanding,
        totalTaxCollected,
        totalTransactions: payments.length,
        courseWiseRevenue: Object.values(courseRevenueMap),
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch payments" },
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
      enrolmentId,
      totalCourseFee,
      discountAmount,
      amountPaid,
      paymentMethod,
      billingName,
      billingEmail,
      billingPhone,
      billingAddress,
      billingState,
      billingGstin,
      transactionReference,
    } = body;

    if (!learnerId || !totalCourseFee || amountPaid === undefined) {
      return NextResponse.json(
        { error: "Learner ID, Course Fee, and Amount Paid are required" },
        { status: 400 }
      );
    }

    const fee = parseFloat(totalCourseFee);
    const discount = discountAmount ? parseFloat(discountAmount) : 0;
    const payable = Math.max(0, fee - discount);
    const paid = parseFloat(amountPaid);
    const balance = Math.max(0, payable - paid);

    const isKarnataka = (billingState || "Karnataka").toLowerCase().trim() === "karnataka";
    const gstType = isKarnataka ? GstType.CGST_SGST : GstType.IGST;

    // Standard India GST math (18% inclusive)
    const taxable = Math.round((payable / 1.18) * 100) / 100;
    const totalTax = Math.round((payable - taxable) * 100) / 100;
    const cgst = isKarnataka ? Math.round((totalTax / 2) * 100) / 100 : 0;
    const sgst = isKarnataka ? Math.round((totalTax / 2) * 100) / 100 : 0;
    const igst = !isKarnataka ? totalTax : 0;

    const count = await prisma.payment.count();
    const year = new Date().getFullYear();
    const paymentCode = `LK-PAY-${year}-${String(count + 1).padStart(4, "0")}`;
    const invoiceNumber = `LK-INV-${year}-${String(count + 1).padStart(4, "0")}`;

    const paymentStatus =
      balance === 0
        ? PaymentStatus.PAID
        : paid > 0
        ? PaymentStatus.PARTIALLY_PAID
        : PaymentStatus.PENDING;

    const payment = await prisma.payment.create({
      data: {
        paymentCode,
        invoiceNumber,
        learnerId,
        enrolmentId: enrolmentId || null,
        totalCourseFee: fee,
        discountAmount: discount,
        taxableAmount: taxable,
        gstType,
        cgstRate: isKarnataka ? 9.0 : 0,
        cgstAmount: cgst,
        sgstRate: isKarnataka ? 9.0 : 0,
        sgstAmount: sgst,
        igstRate: !isKarnataka ? 18.0 : 0,
        igstAmount: igst,
        totalAmountPayable: payable,
        amountPaid: paid,
        balanceRemaining: balance,
        paymentDate: paid > 0 ? new Date() : null,
        paymentMethod: (paymentMethod as PaymentMethod) || PaymentMethod.RAZORPAY,
        paymentStatus,
        transactionReference: transactionReference || `TXN-${Date.now()}`,
        billingName: billingName || "Learner",
        billingEmail: billingEmail || "learner@example.com",
        billingPhone: billingPhone || "+91 98450 00000",
        billingAddress: billingAddress || "Bengaluru",
        billingState: billingState || "Karnataka",
        billingGstin: billingGstin || null,
        recordedById: user.id,
      },
      include: { learner: true },
    });

    return NextResponse.json({ success: true, payment }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to record payment" },
      { status: 500 }
    );
  }
}
