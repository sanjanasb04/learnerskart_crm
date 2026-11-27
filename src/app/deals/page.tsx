"use client";

import React, { useState, useEffect } from "react";
import { CRMShell } from "@/components/CRMShell";
import { formatINR, formatISTDate } from "@/lib/utils";
import {
  GitBranch,
  Plus,
  DollarSign,
  ChevronRight,
  UserCheck,
  CheckCircle2,
  X,
  AlertCircle,
  Building,
  Calendar,
  Layers,
  ArrowRight,
} from "lucide-react";

const STAGES = [
  { key: "QUALIFIED", label: "Qualified", color: "border-blue-500 bg-blue-50/50" },
  { key: "COUNSELLING_DONE", label: "Counselling Done", color: "border-purple-500 bg-purple-50/50" },
  { key: "QUOTE_SENT", label: "Quote Sent", color: "border-indigo-500 bg-indigo-50/50" },
  { key: "PAYMENT_PENDING", label: "Payment Pending", color: "border-amber-500 bg-amber-50/50" },
  { key: "WON", label: "Won (Enrolled)", color: "border-emerald-500 bg-emerald-50/50" },
  { key: "LOST", label: "Lost", color: "border-rose-500 bg-rose-50/50" },
];

export default function DealsPage() {
  const [deals, setDeals] = useState<any[]>([]);
  const [stageSummary, setStageSummary] = useState<any>({});
  const [totalPipelineValue, setTotalPipelineValue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"kanban" | "table">("kanban");
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const fetchDeals = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/deals");
      const data = await res.json();
      if (res.ok) {
        setDeals(data.deals || []);
        setStageSummary(data.stageSummary || {});
        setTotalPipelineValue(data.totalPipelineValue || 0);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeals();
  }, []);

  const handleStageChange = async (dealId: string, nextStage: string) => {
    try {
      const res = await fetch(`/api/deals/${dealId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage: nextStage }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update stage");

      if (data.autoCreatedEnrolment) {
        setActionSuccess(
          `🎉 Deal marked as WON! Automatically enrolled candidate (Enrolment: ${data.autoCreatedEnrolment}, Learner: ${data.autoCreatedLearner}) and generated GST Invoice!`
        );
      } else {
        setActionSuccess(`Deal moved to stage: ${nextStage.replace("_", " ")}`);
      }
      setTimeout(() => setActionSuccess(null), 5000);
      fetchDeals();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <CRMShell>
      <div className="space-y-5 max-w-7xl mx-auto">
        {/* Toast Alert */}
        {actionSuccess && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center justify-between shadow-sm animate-in fade-in">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span className="font-semibold">{actionSuccess}</span>
            </div>
            <button onClick={() => setActionSuccess(null)} className="text-emerald-600 hover:text-emerald-900">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Header & Pipeline Total */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                Sales Pipeline & Deals
              </h1>
              <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-blue-100 text-blue-700">
                {deals.length} Active Deals
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Visual deal qualification funnel. Moving a deal to "Won" automatically provisions learner profile and enrolment.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="bg-blue-50 border border-blue-200 px-4 py-2 rounded-xl text-right">
              <p className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">
                Total Pipeline Value
              </p>
              <h3 className="text-lg font-bold text-blue-900">
                {formatINR(totalPipelineValue)}
              </h3>
            </div>

            <div className="flex rounded-lg border border-slate-200 overflow-hidden bg-slate-50 p-0.5">
              <button
                onClick={() => setViewMode("kanban")}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                  viewMode === "kanban"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Kanban
              </button>
              <button
                onClick={() => setViewMode("table")}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                  viewMode === "table"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                List View
              </button>
            </div>
          </div>
        </div>

        {/* Kanban Board View */}
        {viewMode === "kanban" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3.5 items-start">
            {STAGES.map((st, idx) => {
              const stageDeals = deals.filter((d) => d.stage === st.key);
              const summary = stageSummary[st.key] || { count: 0, value: 0 };
              const nextStageKey = idx < STAGES.length - 2 ? STAGES[idx + 1].key : null;

              return (
                <div
                  key={st.key}
                  className="bg-slate-100/70 rounded-xl p-3 border border-slate-200 flex flex-col min-h-[500px]"
                >
                  {/* Column Header */}
                  <div className="pb-2.5 mb-2.5 border-b border-slate-200">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-800">
                        {st.label}
                      </h4>
                      <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold flex items-center justify-center">
                        {summary.count}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-blue-700 mt-1">
                      {formatINR(summary.value)}
                    </p>
                  </div>

                  {/* Deal Cards */}
                  <div className="space-y-2.5 flex-1">
                    {stageDeals.length === 0 ? (
                      <div className="py-8 text-center text-slate-400 text-[11px] italic">
                        No deals in stage
                      </div>
                    ) : (
                      stageDeals.map((deal) => (
                        <div
                          key={deal.id}
                          className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs hover:shadow-md transition-all space-y-2.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                              {deal.dealCode}
                            </span>
                            <span className="text-xs font-bold text-blue-600">
                              {formatINR(deal.dealValue)}
                            </span>
                          </div>

                          <div>
                            <h5 className="text-xs font-bold text-slate-900 leading-snug">
                              {deal.title}
                            </h5>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {deal.contact?.fullName} • {deal.course?.courseCode}
                            </p>
                          </div>

                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
                            <span>Rep: <strong>{deal.assignedRep?.name?.split(" ")[0]}</strong></span>
                            {deal.stage === "WON" ? (
                              <span className="px-1.5 py-0.5 rounded font-bold bg-emerald-100 text-emerald-800">
                                Enrolled ✓
                              </span>
                            ) : deal.stage === "LOST" ? (
                              <span className="px-1.5 py-0.5 rounded font-bold bg-rose-100 text-rose-800">
                                Closed
                              </span>
                            ) : (
                              <div className="flex items-center gap-1">
                                {nextStageKey && (
                                  <button
                                    onClick={() => handleStageChange(deal.id, nextStageKey)}
                                    className="px-2 py-0.5 text-[10px] font-bold text-blue-600 hover:bg-blue-50 rounded border border-blue-200 transition-colors flex items-center gap-0.5"
                                    title={`Advance to ${nextStageKey}`}
                                  >
                                    <span>Advance</span>
                                    <ChevronRight className="w-3 h-3" />
                                  </button>
                                )}
                                <button
                                  onClick={() => handleStageChange(deal.id, "WON")}
                                  className="px-1.5 py-0.5 text-[10px] font-bold text-emerald-600 hover:bg-emerald-50 rounded border border-emerald-200 transition-colors"
                                  title="Mark as Won"
                                >
                                  Won
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Table View */
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                    <th className="py-3.5 px-4">Deal Code & Title</th>
                    <th className="py-3.5 px-4">Candidate Contact</th>
                    <th className="py-3.5 px-4">Course</th>
                    <th className="py-3.5 px-4">Stage</th>
                    <th className="py-3.5 px-4">Deal Value</th>
                    <th className="py-3.5 px-4">Assigned Rep</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {deals.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 mr-2">
                          {d.dealCode}
                        </span>
                        <span className="font-bold text-slate-900">{d.title}</span>
                      </td>

                      <td className="py-3.5 px-4 text-slate-700">
                        {d.contact?.fullName} ({d.contact?.email})
                      </td>

                      <td className="py-3.5 px-4 text-slate-700 font-medium">
                        {d.course?.name}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="inline-block px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                          {d.stage.replace("_", " ")}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-bold text-blue-600">
                        {formatINR(d.dealValue)}
                      </td>

                      <td className="py-3.5 px-4 text-slate-700">
                        {d.assignedRep?.name}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        {d.stage !== "WON" && (
                          <button
                            onClick={() => handleStageChange(d.id, "WON")}
                            className="px-2.5 py-1 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors"
                          >
                            Mark Won (Auto-Enrol)
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </CRMShell>
  );
}
