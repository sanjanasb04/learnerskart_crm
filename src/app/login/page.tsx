"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Users,
  AlertCircle,
  Sparkles,
} from "lucide-react";

const DEMO_ACCOUNTS = [
  {
    role: "SUPER ADMIN",
    name: "Shantayya",
    email: "admin@learnerskart.com",
    pass: "Admin@123",
    badge: "Full Access",
    color: "bg-blue-600 text-white",
  },
  {
    role: "SALES MANAGER",
    name: "Shantayya",
    email: "manager@learnerskart.com",
    pass: "Manager@123",
    badge: "Team View",
    color: "bg-purple-600 text-white",
  },
  {
    role: "SALES REP",
    name: "Sales Representative 1",
    email: "rep1@learnerskart.com",
    pass: "Rep@123",
    badge: "Assigned Leads",
    color: "bg-emerald-600 text-white",
  },
  {
    role: "SALES REP",
    name: "Sales Representative 2",
    email: "rep2@learnerskart.com",
    pass: "Rep@123",
    badge: "Pipeline & Follow-ups",
    color: "bg-teal-600 text-white",
  },
  {
    role: "COUNSELLOR",
    name: "Academic Counsellor",
    email: "counsellor@learnerskart.com",
    pass: "LK@123456",
    badge: "Learner Ops",
    color: "bg-amber-600 text-white",
  },
  {
    role: "TRAINER",
    name: "Technical Trainer",
    email: "trainer@learnerskart.com",
    pass: "LK@123456",
    badge: "Batches & Attendance",
    color: "bg-indigo-600 text-white",
  },
  {
    role: "ACCOUNTS",
    name: "Finance & Accounts Officer",
    email: "accounts@learnerskart.com",
    pass: "LK@123456",
    badge: "Invoices & GST",
    color: "bg-rose-600 text-white",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@learnerskart.com");
  const [password, setPassword] = useState("Admin@123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedAccount = DEMO_ACCOUNTS.find(
    (a) => a.email.toLowerCase() === email.toLowerCase()
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      router.push("/");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Failed to sign in");
    } finally {
      setLoading(false);
    }
  };

  const selectDemoAccount = (acc: (typeof DEMO_ACCOUNTS)[0]) => {
    setEmail(acc.email);
    setPassword(acc.pass);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0f1d] via-[#0f172a] to-[#1e293b] flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-slate-700/50">
        {/* Left Column: Brand & Role Selector */}
        <div className="lg:col-span-5 bg-[#0f172a] p-8 text-white flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
                <GraduationCap className="w-7 h-7" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">
                  Learners<span className="text-blue-400">Kart</span>
                </h1>
                <p className="text-xs text-slate-400 font-medium">
                  Enterprise Education CRM
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed mb-6">
              Unified Lead-to-Certification management system for professional certification courses, batch scheduling, GST invoicing, and learner analytics.
            </p>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-blue-400" />
                <span>One-Click Role Switcher</span>
              </div>
              <div className="space-y-1.5">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => selectDemoAccount(acc)}
                    className={`w-full text-left p-2 rounded-lg text-xs transition-all flex items-center justify-between border ${
                      email === acc.email
                        ? "bg-slate-800 border-blue-500 text-white shadow-sm"
                        : "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800/80"
                    }`}
                  >
                    <div className="truncate pr-2">
                      <span className="font-semibold text-slate-200 block truncate">
                        {acc.name}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {acc.email}
                      </span>
                    </div>
                    <span
                      className={`text-[9px] px-2 py-0.5 rounded font-bold uppercase shrink-0 ${acc.color}`}
                    >
                      {acc.role}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-800/80 text-[11px] text-slate-500 flex items-center justify-between">
            <span>Production v1.0 • IST Zone</span>
            <span className="flex items-center gap-1 text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" />
              DPDP Act Compliant
            </span>
          </div>
        </div>

        {/* Right Column: Sign In Form */}
        <div className="lg:col-span-7 p-8 sm:p-12 bg-white flex flex-col justify-center">
          <div className="max-w-md mx-auto w-full">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                Sign in to your CRM portal
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Enter your professional credentials or select a demo role from the left pane.
              </p>
            </div>

            {error && (
              <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Corporate Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@learnerskart.com"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all text-slate-900"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Password
                  </label>
                  <span className="text-xs text-blue-600 font-medium cursor-pointer hover:underline">
                    Forgot password?
                  </span>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all text-slate-900"
                  />
                </div>
              </div>

              <div className="flex items-center">
                <input
                  id="remember"
                  type="checkbox"
                  defaultChecked
                  className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                />
                <label
                  htmlFor="remember"
                  className="ml-2 text-xs font-medium text-slate-600"
                >
                  Remember this device for 7 days
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-lg shadow-md shadow-blue-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>
                      {selectedAccount
                        ? `Sign In as ${selectedAccount.name} (${selectedAccount.role})`
                        : "Sign In to CRM"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>LearnersKart EdTech Platform</span>
              <a
                href="https://www.learnerskart.com"
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 hover:underline font-medium"
              >
                Visit Website ↗
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
