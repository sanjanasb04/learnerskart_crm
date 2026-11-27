import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const learner = await prisma.learner.findUnique({
      where: { id: params.id },
      include: {
        assignedCounsellor: { select: { id: true, name: true, email: true, phone: true } },
        contact: {
          include: {
            convertedFromLead: {
              include: { activities: { orderBy: { createdAt: "desc" } } },
            },
          },
        },
        enrolments: {
          include: {
            course: true,
            batch: { include: { trainer: true } },
            certificates: true,
          },
        },
        payments: {
          orderBy: { createdAt: "desc" },
        },
        calls: {
          include: { employee: { select: { name: true } } },
          orderBy: { callDateTime: "desc" },
        },
        followUps: {
          include: { assignee: { select: { name: true } } },
          orderBy: { scheduledDate: "asc" },
        },
        certificates: {
          include: { course: true, verifiedBy: { select: { name: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!learner) {
      return NextResponse.json({ error: "Learner not found" }, { status: 404 });
    }

    return NextResponse.json({ learner });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch learner profile" },
      { status: 500 }
    );
  }
}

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
    const { fullName, email, phoneNumber, whatsappNumber, city, state, assignedCounsellorId, internalNotes } = body;

    const updated = await prisma.learner.update({
      where: { id: params.id },
      data: {
        fullName: fullName !== undefined ? fullName : undefined,
        email: email !== undefined ? email.toLowerCase().trim() : undefined,
        phoneNumber: phoneNumber !== undefined ? phoneNumber.trim() : undefined,
        whatsappNumber: whatsappNumber !== undefined ? whatsappNumber : undefined,
        city: city !== undefined ? city : undefined,
        state: state !== undefined ? state : undefined,
        assignedCounsellorId: assignedCounsellorId !== undefined ? assignedCounsellorId : undefined,
        internalNotes: internalNotes !== undefined ? internalNotes : undefined,
      },
    });

    return NextResponse.json({ success: true, learner: updated });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to update learner" },
      { status: 500 }
    );
  }
}
