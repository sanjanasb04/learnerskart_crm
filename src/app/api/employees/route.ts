import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hashPassword } from "@/lib/auth";
import { Role } from "@prisma/client";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== "SUPER_ADMIN" && user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Only administrators can manage staff and employees" },
        { status: 403 }
      );
    }

    const employees = await prisma.user.findMany({
      where: { role: { not: "LEARNER" } },
      include: {
        employeeProfile: true,
        assignedLeads: {
          select: { id: true, leadStatus: true, expectedRevenue: true },
        },
        loggedCalls: { select: { id: true, outcome: true } },
        assignedDeals: {
          select: { id: true, stage: true, dealValue: true },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    const performanceData = employees.map((emp) => {
      const leadsAssigned = emp.assignedLeads.length;
      const callsCompleted = emp.loggedCalls.length;
      const successfulCalls = emp.loggedCalls.filter(
        (c) => c.outcome === "CONNECTED" || c.outcome === "INTERESTED"
      ).length;
      const wonDeals = emp.assignedDeals.filter((d) => d.stage === "WON");
      const enrolmentsGenerated = wonDeals.length;
      const revenueGenerated = wonDeals.reduce((sum, d) => sum + Number(d.dealValue || 0), 0);
      const conversionRate = leadsAssigned > 0 ? Math.round((enrolmentsGenerated / leadsAssigned) * 100) : 0;
      const targetMonthlyRevenue = Number(emp.employeeProfile?.targetMonthlyRevenue || 0);
      const targetAchievementRate =
        targetMonthlyRevenue > 0
          ? Math.min(100, Math.round((revenueGenerated / targetMonthlyRevenue) * 100))
          : 100;

      return {
        id: emp.id,
        name: emp.name,
        email: emp.email,
        role: emp.role,
        phone: emp.phone,
        isActive: emp.isActive,
        employeeCode: emp.employeeProfile?.employeeCode || "LK-EMP-XXX",
        department: emp.employeeProfile?.department || "Sales",
        designation: emp.employeeProfile?.designation || "Executive",
        targetMonthlyRevenue,
        targetMonthlyEnrolments: emp.employeeProfile?.targetMonthlyEnrolments || 0,
        leadsAssigned,
        callsCompleted,
        successfulCalls,
        enrolmentsGenerated,
        revenueGenerated,
        conversionRate,
        targetAchievementRate,
      };
    });

    return NextResponse.json({ employees: performanceData });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch employees" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "SUPER_ADMIN" && user.role !== "ADMIN")) {
      return NextResponse.json(
        { error: "Only administrators can add new employees" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { name, email, password, role, phone, department, designation, targetRevenue, targetEnrolments } = body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email, and password are required" },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });
    if (existing) {
      return NextResponse.json(
        { error: "An employee with this email already exists" },
        { status: 409 }
      );
    }

    const existingCodes = await prisma.employeeProfile.findMany({
      select: { employeeCode: true },
    });
    const maxNum = existingCodes.reduce((max, item) => {
      const m = item.employeeCode.match(/(\d+)$/);
      const num = m ? parseInt(m[1], 10) : 0;
      return num > max ? num : max;
    }, 0);
    const prefix =
      role === "SALES_REPRESENTATIVE" ? "LK-REP" : role === "MARKETING" ? "LK-MKT" : "LK-EMP";
    const employeeCode = `${prefix}-${String(maxNum + 1).padStart(3, "0")}`;
    const passwordHash = await hashPassword(password);

    const newEmp = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        passwordHash,
        role: (role as Role) || Role.SALES_REPRESENTATIVE,
        phone: phone || null,
        employeeProfile: {
          create: {
            employeeCode,
            department: department || "Sales",
            designation: designation || "Sales Representative",
            targetMonthlyRevenue: targetRevenue ? parseFloat(targetRevenue) : 1000000,
            targetMonthlyEnrolments: targetEnrolments ? parseInt(targetEnrolments) : 20,
          },
        },
      },
      include: { employeeProfile: true },
    });

    return NextResponse.json({ success: true, employee: newEmp }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to create employee" },
      { status: 500 }
    );
  }
}
