"use client";

import React, { useState, useEffect } from "react";
import { CRMShell } from "@/components/CRMShell";
import { formatINR } from "@/lib/utils";
import {
  UserCheck,
  Plus,
  Mail,
  Phone,
  Target,
  Award,
  PhoneCall,
  CheckCircle2,
  X,
  TrendingUp,
  Shield,
  Briefcase,
  Users,
  Trash2,
  AlertCircle,
} from "lucide-react";

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [accessDenied, setAccessDenied] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "LK@123456",
    role: "SALES_REPRESENTATIVE",
    phone: "",
    department: "Sales",
    designation: "Sales Executive",
    targetRevenue: "1000000",
    targetEnrolments: "20",
  });

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/employees");
      if (res.status === 403) {
        setAccessDenied(true);
        setEmployees([]);
        return;
      }
      const data = await res.json();
      if (res.ok) {
        setAccessDenied(false);
        setEmployees(data.employees || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveEmployee = async (emp: any) => {
    if (!confirm(`Remove ${emp.name} (${emp.email})? Existing leads assigned to them will be unassigned.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/employees/${emp.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to remove employee");
      setActionSuccess(`Removed ${emp.name} (${emp.email}) successfully.`);
      setTimeout(() => setActionSuccess(null), 4000);
      fetchEmployees();
    } catch (err: any) {
      alert(err.message);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add employee");

      setIsAddOpen(false);
      setFormData({
        name: "",
        email: "",
        password: "LK@123456",
        role: "SALES_REPRESENTATIVE",
        phone: "",
        department: "Sales",
        designation: "Sales Executive",
        targetRevenue: "1000000",
        targetEnrolments: "20",
      });
      setActionSuccess("Employee onboarded and assigned employee code!");
      setTimeout(() => setActionSuccess(null), 4000);
      fetchEmployees();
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
                Sales Employee & Staff Management
              </h1>
              <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-blue-100 text-blue-700">
                {employees.length} Staff Members
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Role-based permissions, call tracking, enrolment attribution, and sales target achievement
            </p>
          </div>

          {!accessDenied && (
            <button
              onClick={() => setIsAddOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm shadow-blue-500/25 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Employee</span>
            </button>
          )}
        </div>

        {/* Staff Performance Comparison Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Employee Performance Scorecard</h3>
            <span className="text-xs text-slate-500">Live CRM metrics from real database activity</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Employee</th>
                  <th className="py-3.5 px-4">Role & Dept</th>
                  <th className="py-3.5 px-4">Leads Assigned</th>
                  <th className="py-3.5 px-4">Calls Completed</th>
                  <th className="py-3.5 px-4">Enrolments</th>
                  <th className="py-3.5 px-4">Revenue Generated</th>
                  <th className="py-3.5 px-4">Target Achievement</th>
                  <th className="py-3.5 px-4">Conversion Rate</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {loading ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-slate-400">
                      <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                      Loading performance records...
                    </td>
                  </tr>
                ) : accessDenied ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-rose-600">
                      <AlertCircle className="w-8 h-8 mx-auto mb-2 text-rose-500" />
                      <p className="font-bold">Administrator Access Required</p>
                      <p className="text-xs text-slate-500 mt-1">
                        Only Admin can view, add, or remove CRM staff accounts.
                      </p>
                    </td>
                  </tr>
                ) : (
                  employees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-600/10 text-blue-700 font-bold flex items-center justify-center text-xs">
                            {emp.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900">{emp.name}</div>
                            <div className="text-[11px] text-slate-400">
                              {emp.employeeCode} • {emp.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                          {emp.role.replace("_", " ")}
                        </span>
                        <div className="text-[11px] text-slate-500 mt-0.5">{emp.department}</div>
                      </td>

                      <td className="py-3.5 px-4 font-semibold text-slate-800">
                        {emp.leadsAssigned}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800">{emp.callsCompleted}</div>
                        <div className="text-[10px] text-emerald-600">
                          {emp.successfulCalls} connected
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        {emp.enrolmentsGenerated}
                      </td>

                      <td className="py-3.5 px-4 font-bold text-blue-600">
                        {formatINR(emp.revenueGenerated)}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="w-28 bg-slate-100 rounded-full h-2 overflow-hidden mb-1">
                          <div
                            className="bg-emerald-500 h-2 rounded-full"
                            style={{ width: `${Math.min(100, emp.targetAchievementRate)}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-semibold text-slate-600">
                          {emp.targetAchievementRate}% of {formatINR(emp.targetMonthlyRevenue)}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="inline-block px-2 py-0.5 rounded font-bold text-[10px] bg-blue-50 text-blue-700 border border-blue-200">
                          {emp.conversionRate}%
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        {emp.role !== "SUPER_ADMIN" ? (
                          <button
                            onClick={() => handleRemoveEmployee(emp)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg border border-rose-200 transition-colors"
                            title="Remove Staff Member"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        ) : (
                          <span className="text-[10px] font-semibold text-slate-400">Primary Admin</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal: Add Employee */}
        {isAddOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-blue-600" />
                  <h3 className="text-base font-bold text-slate-900">Add Staff Member</h3>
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
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Meenal Jain"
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
                      placeholder="meenal@learnerskart.com"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Password *
                    </label>
                    <input
                      type="password"
                      required
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Role *
                    </label>
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-semibold"
                    >
                      <option value="SALES_REPRESENTATIVE">Sales Representative</option>
                      <option value="MARKETING">Marketing</option>
                      <option value="SALES_MANAGER">Sales Manager</option>
                      <option value="COUNSELLOR">Counsellor</option>
                      <option value="TRAINER">Trainer</option>
                      <option value="ACCOUNTS">Accounts</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Department
                    </label>
                    <input
                      type="text"
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Monthly Revenue Target (INR)
                    </label>
                    <input
                      type="number"
                      value={formData.targetRevenue}
                      onChange={(e) => setFormData({ ...formData, targetRevenue: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Target Monthly Enrolments
                    </label>
                    <input
                      type="number"
                      value={formData.targetEnrolments}
                      onChange={(e) => setFormData({ ...formData, targetEnrolments: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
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
                    Create Employee Profile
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
