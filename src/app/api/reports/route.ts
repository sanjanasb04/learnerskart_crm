import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { LeadStatus, PaymentStatus, LearnerStatus, CertificateStatus, FollowUpStatus } from "@prisma/client";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const reportType = searchParams.get("type") || "revenue";
    const courseId = searchParams.get("courseId");
    const employeeId = searchParams.get("employeeId");

    let data: any = [];
    let summary: any = {};

    switch (reportType) {
      case "website_visitors": {
        const cleanWhere = { NOT: { pageUrl: { contains: "cb=" } } };
        const events = await prisma.websiteEvent.findMany({
          where: cleanWhere,
          take: 50,
          orderBy: { createdAt: "desc" },
        });
        const total = await prisma.websiteEvent.count({ where: cleanWhere });
        data = events.map((e) => ({
          sessionId: e.anonymousSessionId.slice(0, 8),
          pageUrl: e.pageUrl,
          referrer: e.referrer || "Direct",
          utmSource: e.utmSource || "Organic",
          device: e.deviceCategory || "Desktop",
          city: e.city || "Bengaluru",
          timestamp: e.createdAt.toISOString(),
        }));
        summary = { totalEvents: total, sampleSize: events.length };
        break;
      }

      case "enquiries": {
        const where: any = {};
        if (courseId) where.interestedCourseId = courseId;
        if (employeeId) where.assignedSalesRepId = employeeId;

        const leads = await prisma.lead.findMany({
          where,
          include: { course: true, assignedSalesRep: true },
          orderBy: { createdAt: "desc" },
          take: 100,
        });
        data = leads.map((l) => ({
          code: l.leadCode,
          name: l.fullName,
          email: l.email,
          phone: l.phoneNumber,
          course: l.course?.name || "General",
          source: l.leadSource,
          rep: l.assignedSalesRep?.name || "Unassigned",
          status: l.leadStatus,
          date: l.createdAt.toISOString().split("T")[0],
        }));
        summary = { totalEnquiries: leads.length };
        break;
      }

      case "leads_by_source": {
        const grouped = await prisma.lead.groupBy({
          by: ["leadSource"],
          _count: { id: true },
        });
        const total = grouped.reduce((acc, g) => acc + g._count.id, 0);
        data = grouped.map((g) => ({
          source: g.leadSource,
          totalLeads: g._count.id,
          percentage: total > 0 ? Number(((g._count.id / total) * 100).toFixed(1)) : 0,
        }));
        summary = { totalLeads: total };
        break;
      }

      case "leads_by_course": {
        const courses = await prisma.course.findMany({
          include: {
            leads: true,
            enrolments: true,
          },
        });
        data = courses.map((c) => ({
          course: c.name,
          code: c.courseCode,
          category: c.category,
          leads: c.leads.length,
          enrolments: c.enrolments.length,
          conversionRate: c.leads.length > 0 ? Number(((c.enrolments.length / c.leads.length) * 100).toFixed(1)) : 0,
        }));
        break;
      }

      case "employee_calls": {
        const users = await prisma.user.findMany({
          where: { role: { in: ["SALES_REPRESENTATIVE", "SALES_MANAGER"] }, isActive: true },
          include: {
            loggedCalls: true,
          },
        });
        data = users.map((u) => {
          const total = u.loggedCalls.length;
          const connected = u.loggedCalls.filter((c) => c.outcome === "CONNECTED").length;
          const duration = Math.round(u.loggedCalls.reduce((sum, c) => sum + c.durationSeconds, 0) / 60);
          return {
            employee: u.name,
            totalCalls: total,
            connectedCalls: connected,
            totalDurationMins: duration,
            connectionRate: total > 0 ? Number(((connected / total) * 100).toFixed(1)) : 0,
          };
        });
        break;
      }

      case "employee_conversion": {
        const users = await prisma.user.findMany({
          where: { role: { in: ["SALES_REPRESENTATIVE", "SALES_MANAGER"] }, isActive: true },
          include: {
            assignedLeads: true,
          },
        });
        data = users.map((u) => {
          const total = u.assignedLeads.length;
          const enrolled = u.assignedLeads.filter((l) => l.leadStatus === "CONVERTED").length;
          const rate = total > 0 ? Number(((enrolled / total) * 100).toFixed(1)) : 0;
          return {
            employee: u.name,
            leadsAssigned: total,
            enrolledCount: enrolled,
            conversionRate: rate,
            estimatedRevenue: enrolled * 28000,
          };
        });
        break;
      }

      case "total_enrolments": {
        const enrolments = await prisma.enrolment.findMany({
          include: {
            learner: true,
            course: true,
            batch: true,
          },
          orderBy: { enrolmentDate: "desc" },
        });
        data = enrolments.map((e) => ({
          enrolmentCode: e.enrolmentCode,
          learner: e.learner.fullName,
          email: e.learner.email,
          course: e.course.name,
          batch: e.batch?.batchCode || "Self-Paced",
          status: e.learningStatus,
          progress: `${e.progressPercentage}%`,
          enrolmentDate: e.enrolmentDate.toISOString().split("T")[0],
        }));
        summary = { count: enrolments.length };
        break;
      }

      case "revenue": {
        const payments = await prisma.payment.findMany({
          where: { paymentStatus: PaymentStatus.PAID },
          include: {
            learner: true,
            enrolment: { include: { course: true } },
          },
          orderBy: { paymentDate: "desc" },
        });
        const total = payments.reduce((sum, p) => sum + Number(p.amountPaid), 0);
        data = payments.map((p) => ({
          invoiceNo: p.invoiceNumber || p.paymentCode,
          learner: p.learner.fullName,
          course: p.enrolment?.course.name || "Course Fee",
          amount: Number(p.amountPaid),
          gstType: p.gstType,
          method: p.paymentMethod,
          date: p.paymentDate ? p.paymentDate.toISOString().split("T")[0] : p.createdAt.toISOString().split("T")[0],
        }));
        summary = { totalRevenue: total, transactions: payments.length };
        break;
      }

      case "pending_payments": {
        const pending = await prisma.payment.findMany({
          where: {
            paymentStatus: { in: [PaymentStatus.PENDING, PaymentStatus.PARTIALLY_PAID] },
          },
          include: {
            learner: true,
            enrolment: { include: { course: true } },
          },
        });
        const totalPending = pending.reduce((sum, p) => sum + Number(p.balanceRemaining), 0);
        data = pending.map((p) => ({
          paymentCode: p.paymentCode,
          learner: p.learner.fullName,
          phone: p.learner.phoneNumber,
          course: p.enrolment?.course.name || "Course",
          courseFee: Number(p.totalAmountPayable),
          paid: Number(p.amountPaid),
          remaining: Number(p.balanceRemaining),
          status: p.paymentStatus,
        }));
        summary = { totalPendingAmount: totalPending, pendingCount: pending.length };
        break;
      }

      case "course_completions": {
        const completed = await prisma.enrolment.findMany({
          where: { learningStatus: LearnerStatus.COMPLETED },
          include: { learner: true, course: true },
        });
        data = completed.map((c) => ({
          learner: c.learner.fullName,
          email: c.learner.email,
          course: c.course.name,
          progress: `${c.progressPercentage}%`,
          attendance: `${c.attendancePercentage}%`,
          completionDate: c.completionDate ? c.completionDate.toISOString().split("T")[0] : "Verified",
          eligibility: c.certificateEligibility,
        }));
        summary = { totalCompleted: completed.length };
        break;
      }

      case "certificates": {
        const certs = await prisma.certificate.findMany({
          include: { learner: true, course: true, verifiedBy: true },
        });
        data = certs.map((c) => ({
          certificateNumber: c.certificateNumber,
          learner: c.learner.fullName,
          course: c.course.name,
          type: c.certificateType,
          status: c.certificateStatus,
          issueDate: c.issueDate ? c.issueDate.toISOString().split("T")[0] : "Pending",
          verifiedBy: c.verifiedBy?.name || "System Admin",
        }));
        summary = { totalIssued: certs.filter((c) => c.certificateStatus === "ISSUED").length };
        break;
      }

      case "lost_leads": {
        const lost = await prisma.lead.findMany({
          where: { leadStatus: { in: [LeadStatus.NOT_INTERESTED, LeadStatus.LOST] } },
          include: { course: true, assignedSalesRep: true },
        });
        data = lost.map((l) => ({
          code: l.leadCode,
          name: l.fullName,
          course: l.course?.name || "Not specified",
          rep: l.assignedSalesRep?.name || "Unassigned",
          status: l.leadStatus,
          notes: l.notes || "Not interested at this time",
          date: l.updatedAt.toISOString().split("T")[0],
        }));
        summary = { totalLost: lost.length };
        break;
      }

      case "follow_up_performance": {
        const users = await prisma.user.findMany({
          where: { role: { in: ["SALES_REPRESENTATIVE", "SALES_MANAGER"] }, isActive: true },
          include: {
            assignedFollowUps: true,
          },
        });
        data = users.map((u) => {
          const total = u.assignedFollowUps.length;
          const completed = u.assignedFollowUps.filter((f) => f.status === "COMPLETED").length;
          const pending = u.assignedFollowUps.filter((f) => f.status === "PENDING").length;
          const missed = u.assignedFollowUps.filter((f) => f.status === "MISSED").length;
          return {
            employee: u.name,
            totalFollowUps: total,
            completed,
            pending,
            missed,
            completionRate: total > 0 ? Number(((completed / total) * 100).toFixed(1)) : 0,
          };
        });
        break;
      }

      case "business_performance":
      default: {
        const [leadsCount, learnersCount, revenueAgg, pendingAgg, coursesCount] = await Promise.all([
          prisma.lead.count(),
          prisma.learner.count(),
          prisma.payment.aggregate({ where: { paymentStatus: "PAID" }, _sum: { amountPaid: true } }),
          prisma.payment.aggregate({
            where: { paymentStatus: { in: ["PENDING", "PARTIALLY_PAID"] } },
            _sum: { balanceRemaining: true },
          }),
          prisma.course.count(),
        ]);
        data = [
          { metric: "Total Inbound Leads", value: leadsCount },
          { metric: "Confirmed Learner Enrolments", value: learnersCount },
          { metric: "Total Realized Revenue (INR)", value: `₹${Number(revenueAgg._sum.amountPaid || 0).toLocaleString("en-IN")}` },
          { metric: "Total Pending Receivables (INR)", value: `₹${Number(pendingAgg._sum.balanceRemaining || 0).toLocaleString("en-IN")}` },
          { metric: "Active Courses in Catalog", value: coursesCount },
        ];
        break;
      }
    }

    return NextResponse.json({ reportType, data, summary });
  } catch (error: any) {
    console.error("Reports API error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
