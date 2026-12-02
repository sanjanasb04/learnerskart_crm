import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "SUPER_ADMIN" && user.role !== "ADMIN")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await req.json();
    const { name, role, phone, isActive, department, designation, targetRevenue, targetEnrolments } = body;

    const updatedUser = await prisma.user.update({
      where: { id: params.id },
      data: {
        name: name !== undefined ? name : undefined,
        role: role !== undefined ? role : undefined,
        phone: phone !== undefined ? phone : undefined,
        isActive: isActive !== undefined ? isActive : undefined,
        employeeProfile: {
          update: {
            department: department !== undefined ? department : undefined,
            designation: designation !== undefined ? designation : undefined,
            targetMonthlyRevenue: targetRevenue !== undefined ? parseFloat(targetRevenue) : undefined,
            targetMonthlyEnrolments: targetEnrolments !== undefined ? parseInt(targetEnrolments) : undefined,
          },
        },
      },
      include: { employeeProfile: true },
    });

    return NextResponse.json({ success: true, employee: updatedUser });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to update employee" },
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
        { error: "Only administrators can remove employees" },
        { status: 403 }
      );
    }

    if (params.id === user.id) {
      return NextResponse.json(
        { error: "You cannot remove your own active administrator account." },
        { status: 400 }
      );
    }

    const target = await prisma.user.findUnique({ where: { id: params.id } });
    if (!target) {
      return NextResponse.json({ error: "Employee not found" }, { status: 404 });
    }

    await prisma.$transaction(async (tx) => {
      // Unassign leads & detach optional user references so history stays intact
      await tx.lead.updateMany({
        where: { assignedSalesRepId: params.id },
        data: { assignedSalesRepId: null },
      });
      await tx.lead.updateMany({
        where: { createdById: params.id },
        data: { createdById: null },
      });
      await tx.deal.updateMany({
        where: { assignedRepId: params.id },
        data: { assignedRepId: user.id },
      });
      await tx.followUp.updateMany({
        where: { assignedToId: params.id },
        data: { assignedToId: user.id },
      });
      await tx.call.updateMany({
        where: { employeeId: params.id },
        data: { employeeId: user.id },
      });
      await tx.leadActivity.updateMany({
        where: { actorId: params.id },
        data: { actorId: null },
      });
      await tx.auditLog.updateMany({
        where: { userId: params.id },
        data: { userId: null },
      });
      await tx.learner.updateMany({
        where: { assignedCounsellorId: params.id },
        data: { assignedCounsellorId: null },
      });
      await tx.batch.updateMany({
        where: { trainerId: params.id },
        data: { trainerId: null },
      });
      await tx.payment.updateMany({
        where: { recordedById: params.id },
        data: { recordedById: user.id },
      });
      await tx.certificate.updateMany({
        where: { verifiedById: params.id },
        data: { verifiedById: null },
      });
      await tx.notification.deleteMany({
        where: { userId: params.id },
      });
      await tx.employeeProfile.deleteMany({
        where: { userId: params.id },
      });
      await tx.user.delete({
        where: { id: params.id },
      });
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("DELETE /api/employees/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to remove employee: " + error.message },
      { status: 500 }
    );
  }
}
