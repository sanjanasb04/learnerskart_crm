"use client";

import React, { useState, useEffect } from "react";
import { CRMShell } from "@/components/CRMShell";
import { formatISTDate, formatISTDateTime } from "@/lib/utils";
import {
  CalendarClock,
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  PhoneCall,
  X,
  Calendar,
  Check,
  UserCheck,
  Layers,
} from "lucide-react";

export default function FollowUpsPage() {
  const [data, setData] = useState<any>({
    today: [],
    overdue: [],
    upcoming: [],
    completed: [],
    stats: { todayCount: 0, overdueCount: 0, upcomingCount: 0, completedCount: 0 },
  });
  const [activeTab, setActiveTab] = useState<"today" | "overdue" | "upcoming" | "completed">("today");
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [completingTask, setCompletingTask] = useState<any | null>(null);
  const [completionNotes, setCompletionNotes] = useState("");
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    scheduledDate: "",
    type: "CALL",
  });

  const fetchFollowUps = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/follow-ups");
      const json = await res.json();
      if (res.ok) setData(json);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFollowUps();
  }, []);

  const handleMarkComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!completingTask) return;
    try {
      const res = await fetch("/api/follow-ups", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: completingTask.id,
          status: "COMPLETED",
          completionNotes,
        }),
      });
      if (res.ok) {
        setCompletingTask(null);
        setCompletionNotes("");
        setActionSuccess("Follow-up marked as completed and logged to timeline!");
        setTimeout(() => setActionSuccess(null), 4000);
        fetchFollowUps();
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/follow-ups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setIsAddOpen(false);
        setFormData({ title: "", scheduledDate: "", type: "CALL" });
        setActionSuccess("Follow-up scheduled!");
        setTimeout(() => setActionSuccess(null), 4000);
        fetchFollowUps();
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const currentList =
    activeTab === "today"
      ? data.today
      : activeTab === "overdue"
      ? data.overdue
      : activeTab === "upcoming"
      ? data.upcoming
      : data.completed;

  return (
    <CRMShell>
      <div className="space-y-5 max-w-7xl mx-auto">
        {actionSuccess && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center justify-between shadow-sm animate-in fade-in">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span className="font-semibold">{actionSuccess}</span>
            </div>
            <button onClick={() => setActionSuccess(null)} className="text-emerald-600 hover:text-emerald-900">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                Follow-up Management
              </h1>
              <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-blue-100 text-blue-700">
                {data.stats.todayCount} Due Today
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Never miss a prospective learner touchpoint or scheduled counselling call
            </p>
          </div>

          <button
            onClick={() => setIsAddOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm shadow-blue-500/25 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Schedule Follow-up</span>
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-1">
          <button
            onClick={() => setActiveTab("today")}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 ${
              activeTab === "today"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <span>Today's Due</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                activeTab === "today" ? "bg-white/20 text-white" : "bg-blue-100 text-blue-700"
              }`}
            >
              {data.stats.todayCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("overdue")}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 ${
              activeTab === "overdue"
                ? "bg-rose-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <span>Overdue</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                activeTab === "overdue" ? "bg-white/20 text-white" : "bg-rose-100 text-rose-700"
              }`}
            >
              {data.stats.overdueCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("upcoming")}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 ${
              activeTab === "upcoming"
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <span>Upcoming</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                activeTab === "upcoming" ? "bg-white/20 text-white" : "bg-indigo-100 text-indigo-700"
              }`}
            >
              {data.stats.upcomingCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("completed")}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 ${
              activeTab === "completed"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <span>Completed</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                activeTab === "completed" ? "bg-white/20 text-white" : "bg-emerald-100 text-emerald-700"
              }`}
            >
              {data.stats.completedCount}
            </span>
          </button>
        </div>

        {/* Task Cards List */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm divide-y divide-slate-100">
          {loading ? (
            <div className="py-12 text-center text-slate-400">
              <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              Loading follow-ups...
            </div>
          ) : currentList.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              <CalendarClock className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p className="font-semibold text-slate-700">No follow-ups in this tab</p>
              <p className="text-xs text-slate-400 mt-1">
                All prospective learner follow-up actions are on schedule!
              </p>
            </div>
          ) : (
            currentList.map((f: any) => (
              <div
                key={f.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-blue-50 text-blue-700 border border-blue-200">
                      {f.type}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900">{f.title}</h4>
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-2">
                    {f.lead && (
                      <span>
                        Lead: <strong>{f.lead.fullName}</strong> ({f.lead.phoneNumber})
                      </span>
                    )}
                    {f.deal && <span>• Deal: {f.deal.dealCode}</span>}
                    <span>• Rep: {f.assignee?.name}</span>
                  </div>
                  {f.completionNotes && (
                    <p className="text-[11px] text-emerald-700 font-medium bg-emerald-50 p-2 rounded-lg mt-1.5 border border-emerald-100">
                      Completion Note: {f.completionNotes}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right text-xs">
                    <div className="font-semibold text-slate-700 flex items-center gap-1 justify-end">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{formatISTDate(f.scheduledDate)}</span>
                    </div>
                    <span
                      className={`text-[10px] font-bold ${
                        f.status === "COMPLETED"
                          ? "text-emerald-600"
                          : activeTab === "overdue"
                          ? "text-rose-600"
                          : "text-blue-600"
                      }`}
                    >
                      {f.status}
                    </span>
                  </div>

                  {f.status !== "COMPLETED" && (
                    <button
                      onClick={() => setCompletingTask(f)}
                      className="px-3 py-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Done</span>
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Modal: Complete Follow-up */}
        {completingTask && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-emerald-50">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <h3 className="text-base font-bold text-slate-900">Mark Follow-up as Completed</h3>
                </div>
                <button onClick={() => setCompletingTask(null)} className="text-slate-400 hover:text-slate-700">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleMarkComplete} className="p-6 space-y-4">
                <p className="text-xs text-slate-600 font-medium">
                  {completingTask.title}
                </p>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Outcome / Discussion Notes *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={completionNotes}
                    onChange={(e) => setCompletionNotes(e.target.value)}
                    placeholder="Candidate confirmed attendance, quote approved, requested syllabus..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  />
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setCompletingTask(null)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm"
                  >
                    Confirm Completion
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Schedule Follow-up */}
        {isAddOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-blue-50">
                <div className="flex items-center gap-2">
                  <CalendarClock className="w-5 h-5 text-blue-600" />
                  <h3 className="text-base font-bold text-slate-900">Schedule Follow-up</h3>
                </div>
                <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-slate-700">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreate} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Task Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. Call candidate to confirm batch enrollment"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Scheduled Date & Time *
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={formData.scheduledDate}
                      onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Follow-up Type
                    </label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    >
                      <option value="CALL">Phone Call</option>
                      <option value="COUNSELLING_SESSION">Counselling Session</option>
                      <option value="EMAIL">Email</option>
                      <option value="WHATSAPP">WhatsApp</option>
                      <option value="MEETING">Meeting</option>
                    </select>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm"
                  >
                    Schedule Task
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </CRMShell>
  );
}
