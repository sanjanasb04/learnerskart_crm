"use client";

import React, { useState, useEffect } from "react";
import { CRMShell } from "@/components/CRMShell";
import Link from "next/link";
import {
  Users,
  TrendingUp,
  PhoneCall,
  CalendarClock,
  BookOpen,
  GraduationCap,
  Award,
  IndianRupee,
  Layers,
  ArrowRight,
  Filter,
  RefreshCw,
  Sparkles,
  CheckCircle2,
  Clock,
  Globe,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  UserCheck,
} from "lucide-react";

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState("all");
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedSource, setSelectedSource] = useState("");
  const [courses, setCourses] = useState<any[]>([]);
  const [runningAutomation, setRunningAutomation] = useState(false);
  const [automationMessage, setAutomationMessage] = useState<string | null>(null);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (dateRange !== "all") params.append("dateRange", dateRange);
      if (selectedCourse) params.append("courseId", selectedCourse);
      if (selectedSource) params.append("leadSource", selectedSource);

      const res = await fetch(`/api/dashboard/stats?${params.toString()}`);
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchCourses = async () => {
    try {
      const res = await fetch("/api/courses");
      if (res.ok) {
        const json = await res.json();
        setCourses(json.courses || []);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleRunAutomation = async () => {
    setRunningAutomation(true);
    setAutomationMessage(null);
    try {
      const res = await fetch("/api/automation/run", { method: "POST" });
      const json = await res.json();
      if (json.summary && json.summary.length > 0) {
        setAutomationMessage(json.summary.join(" • "));
      } else {
        setAutomationMessage("All automation rules evaluated. CRM in sync.");
      }
      fetchDashboard();
    } catch (e: any) {
      setAutomationMessage("Automation runner encountered an error.");
    } finally {
      setRunningAutomation(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
    fetchCourses();
  }, [dateRange, selectedCourse, selectedSource]);

  const kpis = data?.kpis || {};
  const funnel = data?.funnel || [];
  const revenue = data?.revenueAnalytics || {};
  const leadAnalytics = data?.leadAnalytics || {};
  const salesPerformance = data?.salesPerformance || [];
  const learning = data?.learningAnalytics || {};

  return (
    <CRMShell>
      <div className="space-y-6">
        {/* Header with Title & Quick Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-blue-100 text-blue-700 font-bold px-2.5 py-0.5 rounded text-xs tracking-wider uppercase">
                Enterprise EdTech CRM
              </span>
              <span className="text-xs text-slate-500">Live IST: Bengaluru HQ</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
              Executive Management Dashboard
            </h1>
            <p className="text-sm text-slate-600">
              End-to-end Learner Journey: Website Visitor → Lead → Counselling → Enrolment → Certificate.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={handleRunAutomation}
              disabled={runningAutomation}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded shadow-sm border border-slate-300 transition"
              title="Trigger auto-assignment, overdue follow-up alerts, & certificate progression"
            >
              <Sparkles className={`w-3.5 h-3.5 text-blue-600 ${runningAutomation ? "animate-spin" : ""}`} />
              {runningAutomation ? "Running..." : "Run Automation Rules"}
            </button>
            <button
              onClick={fetchDashboard}
              className="p-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded shadow-sm transition"
              title="Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <Link
              href="/leads?new=1"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded shadow-sm transition"
            >
              + Add Lead
            </Link>
          </div>
        </div>

        {/* Automation Alert banner if triggered */}
        {automationMessage && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{automationMessage}</span>
            </div>
            <button onClick={() => setAutomationMessage(null)} className="text-emerald-700 font-bold ml-4">
              ✕
            </button>
          </div>
        )}

        {/* Filters Toolbar */}
        <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-600 font-semibold">
            <Filter className="w-4 h-4 text-blue-600" />
            <span>Dashboard Filters:</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Date Range Selector */}
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 text-slate-700 font-medium focus:ring-1 focus:ring-blue-500"
            >
              <option value="all">Date: All Time</option>
              <option value="7d">Date: Last 7 Days</option>
              <option value="30d">Date: Last 30 Days</option>
              <option value="90d">Date: Last 90 Days</option>
              <option value="1y">Date: Last 1 Year</option>
            </select>

            {/* Course Filter */}
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 text-slate-700 font-medium focus:ring-1 focus:ring-blue-500 max-w-[200px]"
            >
              <option value="">Course: All Courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.courseCode || c.code} - {c.name}
                </option>
              ))}
            </select>

            {/* Lead Source Filter */}
            <select
              value={selectedSource}
              onChange={(e) => setSelectedSource(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 text-slate-700 font-medium focus:ring-1 focus:ring-blue-500"
            >
              <option value="">Source: All Sources</option>
              <option value="WEBSITE">Website Form</option>
              <option value="GOOGLE_ADS">Google Ads</option>
              <option value="FACEBOOK_ADS">Facebook Ads</option>
              <option value="LINKEDIN">LinkedIn</option>
              <option value="WHATSAPP">WhatsApp</option>
              <option value="PHONE_CALL">Direct Phone Call</option>
              <option value="REFERRAL">Referral</option>
            </select>

            {(selectedCourse || selectedSource || dateRange !== "all") && (
              <button
                onClick={() => {
                  setSelectedCourse("");
                  setSelectedSource("");
                  setDateRange("all");
                }}
                className="text-blue-600 hover:underline font-semibold ml-1"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* 12 MANDATORY KPI CARDS */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
          {/* Card 1 */}
          <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-sm hover:border-blue-400 transition">
            <div className="flex items-center justify-between text-slate-500 mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Website Visitors</span>
              <Globe className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-xl font-bold text-slate-900">{kpis.totalWebsiteVisitors?.toLocaleString("en-IN") || 0}</div>
            <span className="text-[10px] text-emerald-600 font-medium flex items-center gap-0.5 mt-0.5">
              <TrendingUp className="w-3 h-3" /> GA4 / Ingested
            </span>
          </div>

          {/* Card 2 */}
          <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-sm hover:border-blue-400 transition">
            <div className="flex items-center justify-between text-slate-500 mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Total Leads</span>
              <Users className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-xl font-bold text-slate-900">{kpis.totalLeads?.toLocaleString("en-IN") || 0}</div>
            <span className="text-[10px] text-slate-500 mt-0.5 block">Pipeline database</span>
          </div>

          {/* Card 3 */}
          <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-sm hover:border-blue-400 transition">
            <div className="flex items-center justify-between text-slate-500 mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider">New Enquiries</span>
              <Sparkles className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-xl font-bold text-amber-600">{kpis.newEnquiries || 0}</div>
            <span className="text-[10px] text-amber-600 font-medium mt-0.5 block">Pending first call</span>
          </div>

          {/* Card 4 */}
          <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-sm hover:border-blue-400 transition">
            <div className="flex items-center justify-between text-slate-500 mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Calls Completed</span>
              <PhoneCall className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-xl font-bold text-slate-900">{kpis.callsCompleted || 0}</div>
            <span className="text-[10px] text-emerald-600 font-medium mt-0.5 block">Counselling logs</span>
          </div>

          {/* Card 5 */}
          <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-sm hover:border-blue-400 transition">
            <div className="flex items-center justify-between text-slate-500 mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Follow-ups Due</span>
              <CalendarClock className="w-4 h-4 text-rose-500" />
            </div>
            <div className="text-xl font-bold text-rose-600">{kpis.followUpsPending || 0}</div>
            <span className="text-[10px] text-rose-600 font-medium mt-0.5 block">Scheduled tasks</span>
          </div>

          {/* Card 6 */}
          <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-sm hover:border-blue-400 transition">
            <div className="flex items-center justify-between text-slate-500 mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Interested</span>
              <CheckCircle2 className="w-4 h-4 text-indigo-500" />
            </div>
            <div className="text-xl font-bold text-indigo-600">{kpis.interestedLearners || 0}</div>
            <span className="text-[10px] text-indigo-600 font-medium mt-0.5 block">High Intent</span>
          </div>

          {/* Card 7 */}
          <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-sm hover:border-blue-400 transition">
            <div className="flex items-center justify-between text-slate-500 mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Enrolled</span>
              <GraduationCap className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-xl font-bold text-blue-600">{kpis.enrolledLearners || 0}</div>
            <span className="text-[10px] text-blue-600 font-medium mt-0.5 block">Confirmed learners</span>
          </div>

          {/* Card 8 */}
          <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-sm hover:border-blue-400 transition">
            <div className="flex items-center justify-between text-slate-500 mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Total Revenue</span>
              <IndianRupee className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-xl font-bold text-emerald-600">₹{(kpis.totalRevenue || 0).toLocaleString("en-IN")}</div>
            <span className="text-[10px] text-emerald-600 font-medium mt-0.5 block">Collected + GST</span>
          </div>

          {/* Card 9 */}
          <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-sm hover:border-blue-400 transition">
            <div className="flex items-center justify-between text-slate-500 mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Pending Dues</span>
              <Clock className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-xl font-bold text-amber-600">₹{(kpis.pendingPayments || 0).toLocaleString("en-IN")}</div>
            <span className="text-[10px] text-amber-600 font-medium mt-0.5 block">Outstanding balance</span>
          </div>

          {/* Card 10 */}
          <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-sm hover:border-blue-400 transition">
            <div className="flex items-center justify-between text-slate-500 mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Active Learners</span>
              <BookOpen className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-xl font-bold text-slate-900">{kpis.activeLearners || 0}</div>
            <span className="text-[10px] text-slate-500 mt-0.5 block">In live cohorts</span>
          </div>

          {/* Card 11 */}
          <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-sm hover:border-blue-400 transition">
            <div className="flex items-center justify-between text-slate-500 mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Completions</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-xl font-bold text-emerald-600">{kpis.courseCompletions || 0}</div>
            <span className="text-[10px] text-emerald-600 font-medium mt-0.5 block">100% syllabus</span>
          </div>

          {/* Card 12 */}
          <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-sm hover:border-blue-400 transition">
            <div className="flex items-center justify-between text-slate-500 mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Certificates</span>
              <Award className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-xl font-bold text-blue-600">{kpis.certificatesIssued || 0}</div>
            <span className="text-[10px] text-slate-500 mt-0.5 block">
              {kpis.certificatesPending || 0} pending review
            </span>
          </div>
        </div>

        {/* SECTION A: LEAD CONVERSION FUNNEL */}
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
                Lead Conversion Funnel
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                End-to-End Progression: Visitors → Enquiries → Contacted → Interested → Payment → Enrolled
              </p>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 bg-blue-50 text-blue-700 rounded border border-blue-200">
              Overall Conversion: {leadAnalytics.conversionPercentage || 0}%
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
            {funnel.map((step: any, idx: number) => (
              <div key={step.stage} className="relative bg-slate-50 p-3 rounded border border-slate-200 flex flex-col justify-between">
                <div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Step {idx + 1}
                  </div>
                  <div className="text-xs font-semibold text-slate-800">{step.stage}</div>
                  <div className="text-lg font-bold text-slate-900 mt-1">{step.count?.toLocaleString("en-IN")}</div>
                </div>

                <div className="mt-3">
                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-blue-600 h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(step.percent, 100)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-slate-500 mt-1 font-medium">
                    <span>Funnel Share</span>
                    <span className="text-blue-700 font-bold">{step.percent}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SECTION B & C: REVENUE & LEAD ANALYTICS (2-Column Grid) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* SECTION B: REVENUE ANALYTICS */}
          <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <IndianRupee className="w-4 h-4 text-emerald-600" />
                    Revenue Analytics
                  </h2>
                  <p className="text-xs text-slate-500">Collected fees by course and collection trends</p>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-emerald-600">
                    ₹{(revenue.totalRevenue || 0).toLocaleString("en-IN")}
                  </div>
                  <div className="text-[10px] text-slate-400">Total Realized Revenue</div>
                </div>
              </div>

              {/* Revenue by Course */}
              <div className="mt-4 space-y-3">
                <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">Revenue By Course</div>
                {revenue.byCourse?.length > 0 ? (
                  revenue.byCourse.map((c: any) => {
                    const pct = revenue.totalRevenue > 0 ? Math.round((c.amount / revenue.totalRevenue) * 100) : 0;
                    return (
                      <div key={c.name} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-semibold text-slate-800">{c.name}</span>
                          <span className="font-bold text-emerald-600">
                            ₹{c.amount.toLocaleString("en-IN")} ({pct}%)
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-emerald-500 h-full rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-xs text-slate-400 py-3 text-center">No payment data in this filter range</div>
                )}
              </div>
            </div>

            <div className="mt-6 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500">Includes 18% GST (CGST/SGST/IGST compliance)</span>
              <Link href="/payments" className="text-blue-600 hover:underline font-semibold flex items-center gap-1">
                View Tax Invoices <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* SECTION C: LEAD SOURCE & LOCATION ANALYTICS */}
          <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-blue-600" />
                    Lead Acquisition & Location
                  </h2>
                  <p className="text-xs text-slate-500">Distribution across inbound channels & geography</p>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-blue-600">{kpis.totalLeads || 0}</div>
                  <div className="text-[10px] text-slate-400">Total Enquiries</div>
                </div>
              </div>

              {/* By Source Bar chart preview */}
              <div className="mt-4 space-y-2.5">
                <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">Leads By Source</div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {leadAnalytics.bySource?.map((s: any) => (
                    <div key={s.source} className="bg-slate-50 p-2 rounded border border-slate-200">
                      <div className="flex justify-between items-center text-slate-600 font-medium">
                        <span className="truncate pr-1">{s.source.replace("_", " ")}</span>
                        <span className="font-bold text-slate-900">{s.count}</span>
                      </div>
                      <div className="text-[10px] text-blue-600 font-semibold mt-0.5">{s.percentage}% share</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Cities */}
              <div className="mt-4">
                <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Top Learner Hubs</div>
                <div className="flex flex-wrap gap-1.5">
                  {leadAnalytics.byLocation?.map((loc: any) => (
                    <span
                      key={loc.city}
                      className="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs rounded border border-slate-200 font-medium"
                    >
                      {loc.city}: <strong className="text-slate-900">{loc.count}</strong>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500">DPDP Act 2023 Consent verified</span>
              <Link href="/leads" className="text-blue-600 hover:underline font-semibold flex items-center gap-1">
                Manage Leads <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* SECTION D: SALES TEAM PERFORMANCE */}
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-blue-600" />
                Sales Team Performance & Conversion
              </h2>
              <p className="text-xs text-slate-500">
                Individual employee scorecards: Call completions, follow-up diligence, enrolments, & closed revenue.
              </p>
            </div>
            <Link href="/employees" className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1">
              Manage Staff Roster <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase tracking-wider text-[11px]">
                  <th className="py-2.5 px-3">Sales Executive</th>
                  <th className="py-2.5 px-3">Role / Dept</th>
                  <th className="py-2.5 px-3 text-center">Leads Assigned</th>
                  <th className="py-2.5 px-3 text-center">Calls Logged</th>
                  <th className="py-2.5 px-3 text-center">Follow-ups Done</th>
                  <th className="py-2.5 px-3 text-center">Enrolments</th>
                  <th className="py-2.5 px-3 text-right">Revenue Closed</th>
                  <th className="py-2.5 px-3 text-right">Conversion Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {salesPerformance.map((rep: any) => (
                  <tr key={rep.id} className="hover:bg-slate-50 transition">
                    <td className="py-2.5 px-3 font-bold text-slate-900">{rep.name}</td>
                    <td className="py-2.5 px-3 text-slate-600">
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[10px] font-medium">
                        {rep.role}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center font-semibold text-slate-800">{rep.leadsAssigned}</td>
                    <td className="py-2.5 px-3 text-center font-semibold text-blue-600">{rep.callsCompleted}</td>
                    <td className="py-2.5 px-3 text-center font-semibold text-emerald-600">{rep.followUpsCompleted}</td>
                    <td className="py-2.5 px-3 text-center font-bold text-slate-900">{rep.enrolmentsGenerated}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-emerald-600">
                      ₹{rep.revenueGenerated.toLocaleString("en-IN")}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] ${
                          rep.conversionRate >= 20
                            ? "bg-emerald-100 text-emerald-800"
                            : rep.conversionRate >= 10
                            ? "bg-blue-100 text-blue-800"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {rep.conversionRate}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* SECTION E: LEARNING & CERTIFICATION ANALYTICS */}
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Award className="w-4 h-4 text-emerald-600" />
                Learning Progression & Certification Lifecycle
              </h2>
              <p className="text-xs text-slate-500">
                Cohort curriculum progress, batch completion rates, and credential issuance verification.
              </p>
            </div>
            <Link href="/certificates" className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1">
              Verify Certificates <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            <div className="p-3 bg-slate-50 rounded border border-slate-200">
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Active In Cohorts</span>
              <div className="text-xl font-bold text-blue-600 mt-1">{learning.activeLearners || 0}</div>
              <span className="text-[10px] text-slate-500">Ongoing batches</span>
            </div>

            <div className="p-3 bg-slate-50 rounded border border-slate-200">
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Avg Progress</span>
              <div className="text-xl font-bold text-emerald-600 mt-1">{learning.avgProgress || 0}%</div>
              <span className="text-[10px] text-slate-500">Curriculum milestone</span>
            </div>

            <div className="p-3 bg-slate-50 rounded border border-slate-200">
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Completed</span>
              <div className="text-xl font-bold text-emerald-700 mt-1">{learning.completedCourses || 0}</div>
              <span className="text-[10px] text-slate-500">Graduated learners</span>
            </div>

            <div className="p-3 bg-slate-50 rounded border border-slate-200">
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Dropouts / On Hold</span>
              <div className="text-xl font-bold text-rose-600 mt-1">{learning.droppedOutLearners || 0}</div>
              <span className="text-[10px] text-slate-500">Retention tracking</span>
            </div>

            <div className="p-3 bg-slate-50 rounded border border-slate-200">
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Certificates Issued</span>
              <div className="text-xl font-bold text-blue-600 mt-1">{learning.certificatesIssued || 0}</div>
              <span className="text-[10px] text-slate-500">Dual issued & signed</span>
            </div>

            <div className="p-3 bg-slate-50 rounded border border-slate-200">
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Pending Audit</span>
              <div className="text-xl font-bold text-amber-600 mt-1">{learning.certificatesPending || 0}</div>
              <span className="text-[10px] text-slate-500">Ready for verification</span>
            </div>
          </div>
        </div>
      </div>
    </CRMShell>
  );
}
