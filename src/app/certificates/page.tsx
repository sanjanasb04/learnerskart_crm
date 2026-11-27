"use client";

import React, { useState, useEffect } from "react";
import { CRMShell } from "@/components/CRMShell";
import { formatISTDate } from "@/lib/utils";
import {
  Award,
  Plus,
  Search,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  Calendar,
  X,
  GraduationCap,
  BookOpen,
} from "lucide-react";

export default function CertificatesPage() {
  const [certificates, setCertificates] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({ totalCertificates: 0, internalCount: 0, externalCount: 0 });
  const [activeTab, setActiveTab] = useState<"INTERNAL" | "EXTERNAL">("INTERNAL");
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const [learners, setLearners] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);

  const [formData, setFormData] = useState({
    learnerId: "",
    courseId: "",
    certificateType: "LEARNERSKART_COMPLETION",
    issuingOrganization: "LearnersKart EdTech",
    certificateName: "PMP Exam Preparation Course Completion Certificate",
    completionDate: new Date().toISOString().slice(0, 10),
    externalCertificateNumber: "",
    externalExamDate: "",
    externalScore: "Above Target in all 3 Domains",
    pdusEarned: "35",
  });

  const fetchCertificates = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/certificates");
      const data = await res.json();
      if (res.ok) {
        setCertificates(data.certificates || []);
        setStats(data.stats || {});
      }

      const lRes = await fetch("/api/learners");
      const lData = await lRes.json();
      if (lRes.ok) setLearners(lData.learners || []);

      const cRes = await fetch("/api/courses");
      const cData = await cRes.json();
      if (cRes.ok) setCourses(cData.courses || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCertificates();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Certificate generation failed");

      setIsAddOpen(false);
      setActionSuccess(`Certificate registered (${data.certificate.certificateCode})!`);
      setTimeout(() => setActionSuccess(null), 4000);
      fetchCertificates();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const filteredCerts = certificates.filter((c) =>
    activeTab === "INTERNAL"
      ? c.certificateType === "LEARNERSKART_COMPLETION"
      : c.certificateType === "EXTERNAL_CERTIFICATION"
  );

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
                Certificate Management Engine
              </h1>
              <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-blue-100 text-blue-700">
                {stats.totalCertificates} Verified Credentials
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Distinguishes LearnersKart internal completion certificates vs verified external certifications (PMI, Scrum Alliance, Axelos)
            </p>
          </div>

          <button
            onClick={() => setIsAddOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm shadow-blue-500/25 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Issue / Verify Certificate</span>
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-3 border-b border-slate-200 pb-1">
          <button
            onClick={() => setActiveTab("INTERNAL")}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 ${
              activeTab === "INTERNAL"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <span>LearnersKart Course Completion (We Issue)</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                activeTab === "INTERNAL" ? "bg-white/20 text-white" : "bg-blue-100 text-blue-700"
              }`}
            >
              {stats.internalCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("EXTERNAL")}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 ${
              activeTab === "EXTERNAL"
                ? "bg-purple-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <span>External Certification (PMI, Scrum Alliance, etc.)</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                activeTab === "EXTERNAL" ? "bg-white/20 text-white" : "bg-purple-100 text-purple-700"
              }`}
            >
              {stats.externalCount}
            </span>
          </button>
        </div>

        {/* Certificates Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Certificate ID & Number</th>
                  <th className="py-3.5 px-4">Learner Name</th>
                  <th className="py-3.5 px-4">Certification Program</th>
                  <th className="py-3.5 px-4">Issuing Body</th>
                  <th className="py-3.5 px-4">Completion / Exam Date</th>
                  <th className="py-3.5 px-4">PDUs / Score</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400">
                      <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                      Loading certificates...
                    </td>
                  </tr>
                ) : filteredCerts.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400">
                      <Award className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                      <p className="font-semibold text-slate-700">No certificates in this category</p>
                      <p className="text-xs text-slate-400 mt-1">
                        Issue a course completion certificate or verify an official PMI/Scrum exam result.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredCerts.map((crt) => (
                    <tr key={crt.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-blue-600 block">{crt.certificateCode}</span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          #{crt.certificateNumber}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        {crt.learner?.fullName}
                        <div className="text-[10px] text-slate-400 font-normal">
                          {crt.learner?.learnerCode}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800">{crt.course?.name}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5">{crt.certificateName}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                          {crt.issuingOrganization}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-slate-700">
                        {formatISTDate(crt.completionDate || crt.externalExamDate)}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800">{crt.pdusEarned} PDUs</div>
                        {crt.externalScore && (
                          <div className="text-[10px] text-emerald-600 font-medium">
                            {crt.externalScore}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            crt.certificateStatus === "ISSUED" || crt.certificateStatus === "VERIFIED"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {crt.certificateStatus}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <a
                          href={`/api/certificates/verify/${crt.certificateCode}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline font-semibold"
                        >
                          <span>Verify</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal: Issue/Verify Certificate */}
        {isAddOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-blue-600" />
                  <h3 className="text-base font-bold text-slate-900">Certificate Credential Entry</h3>
                </div>
                <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-slate-700">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreate} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Certificate Category *
                  </label>
                  <select
                    value={formData.certificateType}
                    onChange={(e) => {
                      const type = e.target.value;
                      setFormData({
                        ...formData,
                        certificateType: type,
                        issuingOrganization: type === "LEARNERSKART_COMPLETION" ? "LearnersKart EdTech" : "PMI",
                        certificateName:
                          type === "LEARNERSKART_COMPLETION"
                            ? "Course Completion Certificate"
                            : "PMP® Certified Project Manager",
                      });
                    }}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-bold"
                  >
                    <option value="LEARNERSKART_COMPLETION">
                      LearnersKart Course Completion (We Issue)
                    </option>
                    <option value="EXTERNAL_CERTIFICATION">
                      External Certification (Verified Result: PMI, Scrum Alliance, Axelos)
                    </option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Learner *
                    </label>
                    <select
                      required
                      value={formData.learnerId}
                      onChange={(e) => setFormData({ ...formData, learnerId: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    >
                      <option value="">Select Candidate...</option>
                      {learners.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.learnerCode} - {l.fullName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Course *
                    </label>
                    <select
                      required
                      value={formData.courseId}
                      onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    >
                      <option value="">Select Course...</option>
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.courseCode} - {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Issuing Organization
                    </label>
                    <input
                      type="text"
                      value={formData.issuingOrganization}
                      onChange={(e) => setFormData({ ...formData, issuingOrganization: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Completion / Exam Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.completionDate}
                      onChange={(e) => setFormData({ ...formData, completionDate: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>
                </div>

                {formData.certificateType === "EXTERNAL_CERTIFICATION" && (
                  <div className="grid grid-cols-2 gap-4 p-3 bg-purple-50/60 rounded-xl border border-purple-200">
                    <div>
                      <label className="block text-xs font-semibold text-purple-900 mb-1">
                        External Cert Number
                      </label>
                      <input
                        type="text"
                        value={formData.externalCertificateNumber}
                        onChange={(e) => setFormData({ ...formData, externalCertificateNumber: e.target.value })}
                        placeholder="e.g. PMI-3849204"
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-purple-900 mb-1">
                        Score / Proficiency
                      </label>
                      <input
                        type="text"
                        value={formData.externalScore}
                        onChange={(e) => setFormData({ ...formData, externalScore: e.target.value })}
                        placeholder="Above Target"
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                      />
                    </div>
                  </div>
                )}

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
                    Register Certificate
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
