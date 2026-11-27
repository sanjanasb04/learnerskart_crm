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
