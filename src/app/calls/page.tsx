"use client";

import React, { useState, useEffect } from "react";
import { CRMShell } from "@/components/CRMShell";
import { formatISTDateTime, formatISTDate } from "@/lib/utils";
import {
  PhoneCall,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  PhoneForwarded,
  PhoneOff,
  UserCheck,
  Calendar,
  X,
  AlertCircle,
  FileText,
} from "lucide-react";

const OUTCOME_STYLES: Record<string, { label: string; color: string }> = {
  CONNECTED: { label: "Connected", color: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  INTERESTED: { label: "Interested", color: "bg-teal-100 text-teal-800 border-teal-200" },
  CALL_BACK_REQUESTED: { label: "Call Back Requested", color: "bg-amber-100 text-amber-800 border-amber-200" },
  BUSY: { label: "Busy", color: "bg-slate-100 text-slate-700 border-slate-200" },
  NOT_ANSWERED: { label: "Not Answered", color: "bg-rose-50 text-rose-700 border-rose-200" },
  SWITCHED_OFF: { label: "Switched Off", color: "bg-slate-100 text-slate-600 border-slate-200" },
  NOT_INTERESTED: { label: "Not Interested", color: "bg-rose-100 text-rose-800 border-rose-300" },
};

export default function CallsPage() {
  const [calls, setCalls] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({
    totalCalls: 0,
    connectedCalls: 0,
    connectedRate: 0,
    avgDurationSecs: 0,
  });
  const [loading, setLoading] = useState(true);
  const [outcomeFilter, setOutcomeFilter] = useState("");
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    phoneNumber: "",
    durationSeconds: "180",
    outcome: "CONNECTED",
    discussionNotes: "",
    nextAction: "",
    nextFollowUpDate: "",
  });

  const fetchCalls = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (outcomeFilter) params.set("outcome", outcomeFilter);
      const res = await fetch(`/api/calls?${params.toString()}`);
      const data = await res.json();
      if (res.ok) {
        setCalls(data.calls || []);
        setStats(data.stats || {});
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCalls();
  }, [outcomeFilter]);

  const handleLogCall = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/calls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to log call");

      setIsLogOpen(false);
      setFormData({
        phoneNumber: "",
        durationSeconds: "180",
        outcome: "CONNECTED",
        discussionNotes: "",
        nextAction: "",
        nextFollowUpDate: "",
      });
      setActionSuccess("Call logged successfully into learner history!");
      setTimeout(() => setActionSuccess(null), 4000);
      fetchCalls();
    } catch (err: any) {
      alert(err.message);
    }
  };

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
                Call Management & Logs
              </h1>
              <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-blue-100 text-blue-700">
                {stats.totalCalls} Calls Logged
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Track sales conversations, connected rates, discussion notes, and automated follow-up triggers
            </p>
          </div>

          <button
            onClick={() => setIsLogOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm shadow-blue-500/25 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Log Direct Call</span>
          </button>
        </div>

        {/* Call KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Total Calls
              </p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">{stats.totalCalls}</h3>
              <p className="text-xs text-slate-500 mt-1">Calls recorded in DB</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <PhoneCall className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Connected Calls
              </p>
              <h3 className="text-2xl font-bold text-emerald-600 mt-1">
                {stats.connectedCalls}
              </h3>
              <p className="text-xs text-emerald-600 mt-1 font-medium">
                {stats.connectedRate}% Connection Rate
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <PhoneForwarded className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Avg Duration
              </p>
              <h3 className="text-2xl font-bold text-purple-600 mt-1">
                {Math.round(stats.avgDurationSecs / 60)}m {stats.avgDurationSecs % 60}s
              </h3>
              <p className="text-xs text-purple-600 mt-1 font-medium">Per interaction</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
              <Clock className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Telephony Mode
              </p>
              <h3 className="text-base font-bold text-slate-900 mt-1">Manual + API</h3>
              <p className="text-xs text-slate-400 mt-1">Ready for Exotel / Knowlarity</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <Calendar className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Calls Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Recent Call Logs</h3>
            <select
              value={outcomeFilter}
              onChange={(e) => setOutcomeFilter(e.target.value)}
              className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
            >
              <option value="">All Call Outcomes</option>
              <option value="CONNECTED">Connected</option>
              <option value="INTERESTED">Interested</option>
              <option value="CALL_BACK_REQUESTED">Call Back Requested</option>
              <option value="BUSY">Busy</option>
              <option value="NOT_ANSWERED">Not Answered</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Contact / Lead</th>
                  <th className="py-3.5 px-4">Phone Number</th>
                  <th className="py-3.5 px-4">Call Outcome</th>
                  <th className="py-3.5 px-4">Duration</th>
                  <th className="py-3.5 px-4">Discussion Notes</th>
                  <th className="py-3.5 px-4">Next Action / Follow-up</th>
                  <th className="py-3.5 px-4">Logged By</th>
                  <th className="py-3.5 px-4">Date & Time (IST)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {calls.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {c.lead?.fullName || c.contact?.fullName || "Prospective Learner"}
                      {c.lead?.leadCode && (
                        <span className="block text-[10px] text-slate-400 font-normal">
                          {c.lead.leadCode}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-slate-700 font-medium">
                      {c.phoneNumber}
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          OUTCOME_STYLES[c.outcome]?.color || "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {OUTCOME_STYLES[c.outcome]?.label || c.outcome}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-slate-600">
                      {c.durationSeconds}s
                    </td>

                    <td className="py-3.5 px-4 text-slate-700 max-w-xs truncate">
                      {c.discussionNotes}
                    </td>

                    <td className="py-3.5 px-4">
                      {c.nextAction ? (
                        <div>
                          <span className="font-semibold text-slate-800">{c.nextAction}</span>
                          {c.nextFollowUpDate && (
                            <div className="text-[10px] text-blue-600 mt-0.5">
                              {formatISTDate(c.nextFollowUpDate)}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-slate-700 font-medium">
                      {c.employee?.name}
                    </td>

                    <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                      {formatISTDateTime(c.callDateTime)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal: Log Direct Call */}
        {isLogOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-emerald-50">
                <div className="flex items-center gap-2">
                  <PhoneCall className="w-5 h-5 text-emerald-600" />
                  <h3 className="text-base font-bold text-slate-900">Log Direct Call</h3>
                </div>
                <button onClick={() => setIsLogOpen(false)} className="text-slate-400 hover:text-slate-700">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleLogCall} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.phoneNumber}
                      onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                      placeholder="+91 98450 12345"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Outcome *
                    </label>
                    <select
                      value={formData.outcome}
                      onChange={(e) => setFormData({ ...formData, outcome: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                    >
                      <option value="CONNECTED">Connected</option>
                      <option value="INTERESTED">Interested</option>
                      <option value="CALL_BACK_REQUESTED">Call Back Requested</option>
                      <option value="BUSY">Busy</option>
                      <option value="NOT_ANSWERED">Not Answered</option>
                      <option value="SWITCHED_OFF">Switched Off</option>
                      <option value="NOT_INTERESTED">Not Interested</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Call Duration (Seconds)
                  </label>
                  <input
                    type="number"
                    value={formData.durationSeconds}
                    onChange={(e) => setFormData({ ...formData, durationSeconds: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Discussion Notes *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={formData.discussionNotes}
                    onChange={(e) => setFormData({ ...formData, discussionNotes: e.target.value })}
                    placeholder="Candidate discussed syllabus, fees, certification provider..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  />
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsLogOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm"
                  >
                    Save Call Record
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
