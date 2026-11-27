"use client";

import React, { useState, useEffect } from "react";
import { CRMShell } from "@/components/CRMShell";
import { formatINR, formatISTDate } from "@/lib/utils";
import {
  GraduationCap,
  Plus,
  Search,
  BookOpen,
  Calendar,
  CheckCircle2,
  X,
  CreditCard,
  PhoneCall,
  Clock,
  Layers,
  Award,
  FileText,
  UserCheck,
} from "lucide-react";

const LEARNER_STATUS_COLORS: Record<string, string> = {
  ENROLLED: "bg-blue-100 text-blue-800 border-blue-200",
  NOT_STARTED: "bg-slate-100 text-slate-700 border-slate-200",
  IN_PROGRESS: "bg-purple-100 text-purple-800 border-purple-200",
  COMPLETED: "bg-emerald-100 text-emerald-800 border-emerald-300 font-bold",
  ON_HOLD: "bg-amber-100 text-amber-800 border-amber-200",
  DROPPED_OUT: "bg-rose-100 text-rose-800 border-rose-200",
};

export default function LearnersPage() {
  const [learners, setLearners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedLearnerId, setSelectedLearnerId] = useState<string | null>(null);
  const [learnerDetail, setLearnerDetail] = useState<any | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    whatsappNumber: "",
    city: "Bengaluru",
    state: "Karnataka",
    internalNotes: "",
  });

  const fetchLearners = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      const res = await fetch(`/api/learners?${params.toString()}`);
      const data = await res.json();
      if (res.ok) setLearners(data.learners || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLearners();
  }, [search]);

  const openProfile = async (id: string) => {
    setSelectedLearnerId(id);
    setDetailLoading(true);
    try {
      const res = await fetch(`/api/learners/${id}`);
      const data = await res.json();
      if (res.ok) setLearnerDetail(data.learner);
    } catch (err) {
      console.error(err);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/learners", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create learner");

      setIsAddOpen(false);
      setActionSuccess(`Learner record created (${data.learner.learnerCode})!`);
      setTimeout(() => setActionSuccess(null), 4000);
      fetchLearners();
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
                Learner Database (360° Profile)
              </h1>
              <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-blue-100 text-blue-700">
                {learners.length} Enrolled Learners
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Complete student records: course progress, attendance %, mock exam scores, payment invoices, and certificate status
            </p>
          </div>

          <button
            onClick={() => setIsAddOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm shadow-blue-500/25 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Learner</span>
          </button>
        </div>

        {/* Search */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by learner code, name, email, phone..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-800"
            />
          </div>
        </div>

        {/* Learners Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Learner Code & Name</th>
                  <th className="py-3.5 px-4">Contact</th>
                  <th className="py-3.5 px-4">Enrolled Courses</th>
                  <th className="py-3.5 px-4">Learning Status</th>
                  <th className="py-3.5 px-4">Course Progress</th>
                  <th className="py-3.5 px-4">Assigned Counsellor</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                      Loading learners...
                    </td>
                  </tr>
                ) : learners.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      <GraduationCap className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                      <p className="font-semibold text-slate-700">No learners in database</p>
                      <p className="text-xs text-slate-400 mt-1">
                        Advance pipeline deals to "Won" to automatically provision learners.
                      </p>
                    </td>
                  </tr>
                ) : (
                  learners.map((lrn) => {
                    const primaryEnrolment = lrn.enrolments?.[0];
                    const progress = Number(primaryEnrolment?.progressPercentage || 0);

                    return (
                      <tr
                        key={lrn.id}
                        className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                        onClick={() => openProfile(lrn.id)}
                      >
                        <td className="py-3.5 px-4">
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 mr-2">
                            {lrn.learnerCode}
                          </span>
                          <span className="font-bold text-slate-900 hover:text-blue-600">
                            {lrn.fullName}
                          </span>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="text-slate-800 font-medium">{lrn.email}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{lrn.phoneNumber}</div>
                        </td>

                        <td className="py-3.5 px-4">
                          {lrn.enrolments?.length > 0 ? (
                            <div className="space-y-0.5">
                              {lrn.enrolments.map((enr: any) => (
                                <span
                                  key={enr.id}
                                  className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 mr-1"
                                >
                                  {enr.course?.courseCode}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-slate-400 italic">No course yet</span>
                          )}
                        </td>

                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                              LEARNER_STATUS_COLORS[primaryEnrolment?.learningStatus || "ENROLLED"]
                            }`}
                          >
                            {(primaryEnrolment?.learningStatus || "ENROLLED").replace("_", " ")}
                          </span>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <div className="w-24 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                              <div
                                className="bg-emerald-500 h-1.5 rounded-full"
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                            <span className="text-[11px] font-bold text-slate-700">
                              {progress}%
                            </span>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 font-medium text-slate-700">
                          {lrn.assignedCounsellor?.name || "Dr. Ananya Nair"}
                        </td>

                        <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => openProfile(lrn.id)}
                            className="px-2.5 py-1 text-xs font-bold text-blue-600 hover:bg-blue-50 rounded border border-blue-200 transition-colors"
                          >
                            360° Profile
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Slide-over: 360° Learner Profile */}
        {selectedLearnerId && (
          <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex justify-end">
            <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
              {detailLoading || !learnerDetail ? (
                <div className="flex-1 flex items-center justify-center text-slate-400">
                  <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mr-3" />
                  Loading learner profile...
                </div>
              ) : (
                <>
                  {/* Profile Header */}
                  <div className="p-6 border-b border-slate-200 bg-slate-50 flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-blue-600 text-white font-bold text-base flex items-center justify-center shadow-md">
                        {learnerDetail.fullName.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-700">
                            {learnerDetail.learnerCode}
                          </span>
                          <h2 className="text-lg font-bold text-slate-900">
                            {learnerDetail.fullName}
                          </h2>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          {learnerDetail.email} • {learnerDetail.phoneNumber} • {learnerDetail.city || "Bengaluru"}, {learnerDetail.state}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => setSelectedLearnerId(null)}
                      className="text-slate-400 hover:text-slate-700 p-1"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Profile Body */}
                  <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Enrolments & Academic Progress */}
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                        <BookOpen className="w-4 h-4 text-blue-600" />
                        <span>Enrolled Certification Courses</span>
                      </h4>

                      <div className="space-y-3">
                        {learnerDetail.enrolments?.map((enr: any) => (
                          <div
                            key={enr.id}
                            className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-900">
                                {enr.course?.name} ({enr.course?.courseCode})
                              </span>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                  LEARNER_STATUS_COLORS[enr.learningStatus]
                                }`}
                              >
                                {enr.learningStatus}
                              </span>
                            </div>

                            <div className="grid grid-cols-3 gap-2 text-center text-xs">
                              <div className="bg-white p-2 rounded border border-slate-200">
                                <span className="text-[10px] text-slate-400 uppercase font-semibold">Attendance</span>
                                <p className="font-bold text-slate-800">{Number(enr.attendancePercentage)}%</p>
                              </div>
                              <div className="bg-white p-2 rounded border border-slate-200">
                                <span className="text-[10px] text-slate-400 uppercase font-semibold">Mock Score</span>
                                <p className="font-bold text-slate-800">
                                  {enr.mockExamScore ? `${Number(enr.mockExamScore)}%` : "Pending"}
                                </p>
                              </div>
                              <div className="bg-white p-2 rounded border border-slate-200">
                                <span className="text-[10px] text-slate-400 uppercase font-semibold">Course Progress</span>
                                <p className="font-bold text-emerald-600">{Number(enr.progressPercentage)}%</p>
                              </div>
                            </div>

                            {enr.batch && (
                              <div className="text-[11px] text-slate-600 pt-2 border-t border-slate-200 flex items-center justify-between">
                                <span>Batch: <strong>{enr.batch.name}</strong></span>
                                <span>Trainer: <strong>{enr.batch.trainer?.name || "TBA"}</strong></span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Financials & Invoices */}
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                        <CreditCard className="w-4 h-4 text-emerald-600" />
                        <span>Payment History & GST Invoices</span>
                      </h4>

                      <div className="space-y-2">
                        {learnerDetail.payments?.length > 0 ? (
                          learnerDetail.payments.map((p: any) => (
                            <div
                              key={p.id}
                              className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between text-xs"
                            >
                              <div>
                                <span className="font-bold text-slate-900">{p.invoiceNumber}</span>
                                <p className="text-[11px] text-slate-500">
                                  {p.gstType} (Taxable: {formatINR(p.taxableAmount)})
                                </p>
                              </div>
                              <div className="text-right">
                                <div className="font-bold text-emerald-600">{formatINR(p.amountPaid)}</div>
                                <span className="text-[10px] font-semibold text-slate-500">
                                  {p.paymentStatus}
                                </span>
                              </div>
                            </div>
                          ))
                        ) : (
                          <p className="text-xs text-slate-400 italic">No payments recorded yet.</p>
                        )}
                      </div>
                    </div>

                    {/* Call History */}
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                        <PhoneCall className="w-4 h-4 text-purple-600" />
                        <span>Call & Counselling Logs</span>
                      </h4>

                      <div className="space-y-2">
                        {learnerDetail.calls?.length > 0 ? (
                          learnerDetail.calls.map((c: any) => (
                            <div
                              key={c.id}
                              className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-slate-800">
                                  {c.outcome} ({c.durationSeconds}s)
                                </span>
                                <span className="text-[10px] text-slate-400">
                                  {formatISTDate(c.callDateTime)}
                                </span>
                              </div>
                              <p className="text-slate-600">{c.discussionNotes}</p>
                            </div>
                          ))
                        ) : (
                          <p className="text-xs text-slate-400 italic">No call records for this learner.</p>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Modal: Add Learner */}
        {isAddOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-blue-600" />
                  <h3 className="text-base font-bold text-slate-900">Direct Learner Registration</h3>
                </div>
                <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-slate-700">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreate} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="e.g. Anand K"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.phoneNumber}
                      onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      State
                    </label>
                    <input
                      type="text"
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Internal Counsellor Notes
                  </label>
                  <textarea
                    rows={2}
                    value={formData.internalNotes}
                    onChange={(e) => setFormData({ ...formData, internalNotes: e.target.value })}
                    placeholder="Candidate learning goals, schedule flexibility..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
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
                    Save Learner Profile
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
