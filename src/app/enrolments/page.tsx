"use client";

import React, { useState, useEffect } from "react";
import { CRMShell } from "@/components/CRMShell";
import { formatISTDate } from "@/lib/utils";
import {
  ClipboardList,
  Search,
  CheckCircle2,
  RefreshCw,
  BookOpen,
  Calendar,
  Layers,
  X,
  AlertCircle,
  GraduationCap,
  Award,
} from "lucide-react";

const LEARNER_STATUS_COLORS: Record<string, string> = {
  ENROLLED: "bg-blue-100 text-blue-800 border-blue-200",
  NOT_STARTED: "bg-slate-100 text-slate-700 border-slate-200",
  IN_PROGRESS: "bg-purple-100 text-purple-800 border-purple-200",
  COMPLETED: "bg-emerald-100 text-emerald-800 border-emerald-300 font-bold",
  ON_HOLD: "bg-amber-100 text-amber-800 border-amber-200",
  DROPPED_OUT: "bg-rose-100 text-rose-800 border-rose-200",
};

export default function EnrolmentsPage() {
  const [enrolments, setEnrolments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingEnrolment, setEditingEnrolment] = useState<any | null>(null);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const [editForm, setEditForm] = useState({
    learningStatus: "IN_PROGRESS",
    attendancePercentage: "85",
    mockExamScore: "82",
    progressPercentage: "75",
  });

  const fetchEnrolments = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/enrolments");
      const data = await res.json();
      if (res.ok) setEnrolments(data.enrolments || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnrolments();
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEnrolment) return;
    try {
      const res = await fetch(`/api/enrolments/${editingEnrolment.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");

      setEditingEnrolment(null);
      setActionSuccess("Course progress, attendance, and exam scores updated!");
      setTimeout(() => setActionSuccess(null), 4000);
      fetchEnrolments();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleLmsSync = async (enrId: string) => {
    setSyncingId(enrId);
    try {
      const res = await fetch(`/api/enrolments/${enrId}/lms-sync`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "LMS sync failed");

      setActionSuccess(data.message || "LMS synced successfully!");
      setTimeout(() => setActionSuccess(null), 4000);
      fetchEnrolments();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSyncingId(null);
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
                Learner Enrolment & Course Progress
              </h1>
              <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-blue-100 text-blue-700">
                {enrolments.length} Active Enrolments
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Cohort tracking, attendance %, mock exam scores, and automated certificate eligibility
            </p>
          </div>
        </div>

        {/* Enrolments Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Enrolment Code & Learner</th>
                  <th className="py-3.5 px-4">Course & Batch</th>
                  <th className="py-3.5 px-4">Learning Status</th>
                  <th className="py-3.5 px-4">Attendance</th>
                  <th className="py-3.5 px-4">Mock Exam</th>
                  <th className="py-3.5 px-4">Progress %</th>
                  <th className="py-3.5 px-4">Certificate Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400">
                      <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                      Loading enrolments...
                    </td>
                  </tr>
                ) : enrolments.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400">
                      <ClipboardList className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                      <p className="font-semibold text-slate-700">No enrolments recorded</p>
                      <p className="text-xs text-slate-400 mt-1">
                        Won deals in the Sales Pipeline automatically create enrolments.
                      </p>
                    </td>
                  </tr>
                ) : (
                  enrolments.map((enr) => (
                    <tr key={enr.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 mr-2">
                          {enr.enrolmentCode}
                        </span>
                        <span className="font-bold text-slate-900">{enr.learner?.fullName}</span>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {enr.learner?.email}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800">{enr.course?.name}</div>
                        <div className="text-[11px] text-blue-600 mt-0.5">
                          {enr.batch?.name || "Self-Paced / No Batch"}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            LEARNER_STATUS_COLORS[enr.learningStatus] || "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {enr.learningStatus.replace("_", " ")}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-semibold text-slate-800">
                        {Number(enr.attendancePercentage)}%
                      </td>

                      <td className="py-3.5 px-4 font-semibold text-slate-800">
                        {enr.mockExamScore ? `${Number(enr.mockExamScore)}%` : "-"}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="w-24 bg-slate-100 rounded-full h-1.5 overflow-hidden mb-1">
                          <div
                            className="bg-emerald-500 h-1.5 rounded-full"
                            style={{ width: `${Number(enr.progressPercentage)}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-bold text-slate-600">
                          {Number(enr.progressPercentage)}%
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                            enr.certificateEligibility === "ISSUED"
                              ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                              : enr.certificateEligibility === "ELIGIBLE"
                              ? "bg-purple-100 text-purple-800 border border-purple-200"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {enr.certificateEligibility}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleLmsSync(enr.id)}
                            disabled={syncingId === enr.id}
                            className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Sync Attendance & Score from LMS"
                          >
                            <RefreshCw
                              className={`w-3.5 h-3.5 ${syncingId === enr.id ? "animate-spin text-blue-600" : ""}`}
                            />
                          </button>

                          <button
                            onClick={() => {
                              setEditingEnrolment(enr);
                              setEditForm({
                                learningStatus: enr.learningStatus,
                                attendancePercentage: String(enr.attendancePercentage),
                                mockExamScore: String(enr.mockExamScore || "80"),
                                progressPercentage: String(enr.progressPercentage),
                              });
                            }}
                            className="px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded border border-slate-200 transition-colors"
                          >
                            Edit Progress
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal: Edit Progress */}
        {editingEnrolment && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-blue-600" />
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Update Course Progress</h3>
                    <p className="text-xs text-slate-500">{editingEnrolment.learner?.fullName}</p>
                  </div>
                </div>
                <button onClick={() => setEditingEnrolment(null)} className="text-slate-400 hover:text-slate-700">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleUpdate} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Learning Status *
                  </label>
                  <select
                    value={editForm.learningStatus}
                    onChange={(e) => setEditForm({ ...editForm, learningStatus: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-semibold"
                  >
                    <option value="ENROLLED">Enrolled</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="COMPLETED">Completed (Marks Certificate Eligible)</option>
                    <option value="ON_HOLD">On Hold</option>
                    <option value="DROPPED_OUT">Dropped Out</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Attendance (%)
                    </label>
                    <input
                      type="number"
                      value={editForm.attendancePercentage}
                      onChange={(e) => setEditForm({ ...editForm, attendancePercentage: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Mock Exam Score (%)
                    </label>
                    <input
                      type="number"
                      value={editForm.mockExamScore}
                      onChange={(e) => setEditForm({ ...editForm, mockExamScore: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Course Completion Progress (%)
                  </label>
                  <input
                    type="number"
                    value={editForm.progressPercentage}
                    onChange={(e) => setEditForm({ ...editForm, progressPercentage: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setEditingEnrolment(null)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm"
                  >
                    Save Progress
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
