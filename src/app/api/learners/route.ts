import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";

    const where: any = {};
    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { phoneNumber: { contains: search, mode: "insensitive" } },
        { learnerCode: { contains: search, mode: "insensitive" } },
        { city: { contains: search, mode: "insensitive" } },
      ];
    }

    const learners = await prisma.learner.findMany({
      where,
      include: {
        assignedCounsellor: { select: { id: true, name: true, email: true } },
        enrolments: {
          include: {
            course: true,
            batch: true,
            certificates: true,
          },
        },
        payments: {
          select: { id: true, amountPaid: true, balanceRemaining: true, paymentStatus: true, invoiceNumber: true },
        },
        _count: { select: { calls: true, followUps: true, certificates: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ learners });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch learners" },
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
    const { fullName, email, phoneNumber, whatsappNumber, city, state, assignedCounsellorId, internalNotes } = body;

    if (!fullName || !email || !phoneNumber) {
      return NextResponse.json(
        { error: "Full Name, Email, and Phone Number are required" },
        { status: 400 }
      );
    }

    const count = await prisma.learner.count();
    const year = new Date().getFullYear();
    const learnerCode = `LK-LRN-${year}-${String(count + 1).padStart(4, "0")}`;

    const learner = await prisma.learner.create({
      data: {
        learnerCode,
        fullName: fullName.trim(),
        email: email.toLowerCase().trim(),
        phoneNumber: phoneNumber.trim(),
        whatsappNumber: whatsappNumber?.trim() || null,
        city: city || null,
        state: state || "Karnataka",
        country: "India",
        assignedCounsellorId: assignedCounsellorId || user.id,
        internalNotes: internalNotes || null,
      },
    });

    return NextResponse.json({ success: true, learner }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to create learner" },
      { status: 500 }
    );
  }
}
