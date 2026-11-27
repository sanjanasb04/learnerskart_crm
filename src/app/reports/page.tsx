"use client";

import React, { useState, useEffect } from "react";
import { CRMShell } from "@/components/CRMShell";
import {
  FileText,
  Download,
  Printer,
  Filter,
  RefreshCw,
  Search,
  ChevronRight,
  TrendingUp,
  BarChart2,
  Users,
  GraduationCap,
  Award,
  IndianRupee,
  PhoneCall,
  Calendar,
} from "lucide-react";

const REPORT_OPTIONS = [
  { id: "revenue", label: "8. Revenue Reports & Tax Invoices", icon: IndianRupee },
  { id: "pending_payments", label: "9. Pending Payments & Receivables", icon: Calendar },
  { id: "enquiries", label: "2. Total Inbound Enquiries", icon: FileText },
  { id: "leads_by_source", label: "3. Leads by Acquisition Source", icon: TrendingUp },
  { id: "leads_by_course", label: "4. Leads by Course & Interest", icon: BarChart2 },
  { id: "employee_calls", label: "5. Employee Call Performance", icon: PhoneCall },
  { id: "employee_conversion", label: "6. Employee Conversion Performance", icon: Users },
  { id: "total_enrolments", label: "7. Total Enrolments & Batches", icon: GraduationCap },
  { id: "course_completions", label: "10. Course Completion Reports", icon: GraduationCap },
  { id: "certificates", label: "11. Certificate Issuance & Audit", icon: Award },
  { id: "lost_leads", label: "12. Lost Leads & Disqualification", icon: Filter },
  { id: "follow_up_performance", label: "13. Follow-up Timeliness", icon: PhoneCall },
  { id: "website_visitors", label: "1. Total Website Visitors & GA4", icon: BarChart2 },
  { id: "business_performance", label: "14. Monthly & Yearly Performance", icon: TrendingUp },
];

export default function ReportsPage() {
  const [selectedReport, setSelectedReport] = useState("revenue");
  const [data, setData] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchReport = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/reports?type=${selectedReport}`);
      if (res.ok) {
        const json = await res.json();
        setData(json.data || []);
        setSummary(json.summary || {});
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [selectedReport]);

  const handleExportCSV = () => {
    if (!data.length) return;
    const headers = Object.keys(data[0]);
    const csvRows = [headers.join(",")];
    data.forEach((row) => {
      const values = headers.map((header) => {
        const val = row[header] ?? "";
        return `"${String(val).replace(/"/g, '""')}"`;
      });
      csvRows.push(values.join(","));
    });
    const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `learnerskart_${selectedReport}_report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  const currentOption = REPORT_OPTIONS.find((r) => r.id === selectedReport);

  const filteredData = data.filter((row) =>
    Object.values(row).some((val) =>
      String(val).toLowerCase().includes(search.toLowerCase())
    )
  );

  return (
    <CRMShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-blue-100 text-blue-700 font-bold px-2.5 py-0.5 rounded text-xs tracking-wider uppercase">
                Analytics & Governance
              </span>
              <span className="text-xs text-slate-500">14 Enterprise Reports</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
              Management Reports Suite
            </h1>
            <p className="text-sm text-slate-600">
              Exportable audits across revenue, acquisitions, sales performance, cohort learning, and certifications.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleExportCSV}
              disabled={data.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded shadow-sm transition disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5 text-blue-600" /> Export CSV
            </button>
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded shadow-sm transition"
            >
              <Printer className="w-3.5 h-3.5" /> Print / Save PDF
            </button>
          </div>
        </div>

        {/* 2-Column Layout: Left Menu of 14 Reports, Right Table */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Left Report Picker */}
          <div className="md:col-span-1 bg-white p-3 rounded-lg border border-slate-200 shadow-sm space-y-1">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider px-2 py-1">
              Select Report (1-14)
            </div>
            {REPORT_OPTIONS.map((item) => {
              const Icon = item.icon;
              const isSelected = selectedReport === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setSelectedReport(item.id)}
                  className={`w-full flex items-center justify-between text-left px-2.5 py-2 rounded text-xs transition ${
                    isSelected
                      ? "bg-blue-50 text-blue-700 font-bold border border-blue-200"
                      : "text-slate-700 hover:bg-slate-50 font-medium"
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? "text-blue-600" : "text-slate-400"}`} />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {isSelected && <ChevronRight className="w-3.5 h-3.5 shrink-0 text-blue-600" />}
                </button>
              );
            })}
          </div>

          {/* Right Main Table */}
          <div className="md:col-span-3 bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <h2 className="text-base font-bold text-slate-900">{currentOption?.label}</h2>
                  <p className="text-xs text-slate-500">Live PostgreSQL records from learnerskart_crm</p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Filter records..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-300 rounded text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 w-44"
                    />
                  </div>
                  <button
                    onClick={fetchReport}
                    className="p-1.5 bg-slate-50 border border-slate-300 hover:bg-slate-100 text-slate-600 rounded"
                    title="Refresh"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                  </button>
                </div>
              </div>

              {/* Summary Stats Badges */}
              {Object.keys(summary).length > 0 && (
                <div className="flex flex-wrap gap-2.5 py-3 border-b border-slate-100">
                  {Object.entries(summary).map(([k, v]) => (
                    <span
                      key={k}
                      className="px-2.5 py-1 bg-blue-50 border border-blue-200 text-blue-800 text-xs rounded font-semibold"
                    >
                      {k.replace(/([A-Z])/g, " $1")}: <strong className="text-blue-900">{String(v)}</strong>
                    </span>
                  ))}
                </div>
              )}

              {/* Report Table */}
              <div className="mt-4 overflow-x-auto">
                {loading ? (
                  <div className="py-12 text-center text-xs text-slate-500">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto text-blue-600 mb-2" />
                    Loading report dataset...
                  </div>
                ) : filteredData.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-400">
                    No records match the active criteria.
                  </div>
                ) : (
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase tracking-wider text-[11px]">
                        {Object.keys(filteredData[0]).map((col) => (
                          <th key={col} className="py-2.5 px-3 font-semibold">
                            {col.replace(/([A-Z])/g, " $1")}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredData.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50 transition">
                          {Object.entries(row).map(([k, val]: any) => (
                            <td key={k} className="py-2.5 px-3 text-slate-800 font-medium">
                              {typeof val === "number" && k.toLowerCase().includes("revenue") ? (
                                <span className="font-bold text-emerald-600">₹{val.toLocaleString("en-IN")}</span>
                              ) : typeof val === "number" && k.toLowerCase().includes("amount") ? (
                                <span className="font-bold text-emerald-600">₹{val.toLocaleString("en-IN")}</span>
                              ) : (
                                String(val ?? "—")
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            <div className="mt-6 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Displaying {filteredData.length} records</span>
              <span>LearnersKart CRM • Certified Auditor Ready</span>
            </div>
          </div>
        </div>
      </div>
    </CRMShell>
  );
}
