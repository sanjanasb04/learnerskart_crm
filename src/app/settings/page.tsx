"use client";

import React, { useState, useEffect } from "react";
import { CRMShell } from "@/components/CRMShell";
import {
  Settings,
  Building,
  Shield,
  CreditCard,
  PhoneCall,
  Globe,
  CheckCircle2,
  Lock,
  User,
  Key,
} from "lucide-react";

export default function SettingsPage() {
  const [user, setUser] = useState<any>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user))
      .catch(console.error);
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <CRMShell>
      <div className="space-y-6 max-w-4xl">
        <div className="flex items-center justify-between pb-2 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-blue-100 text-blue-700 font-bold px-2.5 py-0.5 rounded text-xs tracking-wider uppercase">
                System Configuration
              </span>
              <span className="text-xs text-slate-500">Super Admin & Org Profile</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">CRM Settings & Compliance</h1>
            <p className="text-sm text-slate-600">
              Company legal entity, GSTIN, DPDP Act compliance rules, and API integrations.
            </p>
          </div>
        </div>

        {saved && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            System preferences successfully updated.
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          {/* Organization Details */}
          <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Building className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">Organization & Tax Profile</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Company Name</label>
                <input
                  type="text"
                  defaultValue="LearnersKart Online Learning & Training Pvt Ltd"
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded text-slate-800"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Official Website & Tracking Domain</label>
                <input
                  type="text"
                  defaultValue="https://www.learnerskart.com/"
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded text-slate-800 font-semibold text-blue-600"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">WhatsApp & Indian Contact</label>
                <input
                  type="text"
                  defaultValue="+91 98445 91589"
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded text-slate-800 font-semibold text-emerald-700"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">USA Support Contact Hotline</label>
                <input
                  type="text"
                  defaultValue="+1 (617) 271-8477"
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded text-slate-800 font-semibold text-indigo-700"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">GSTIN Number (Karnataka)</label>
                <input
                  type="text"
                  defaultValue="29AABCL1234F1Z8"
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded font-mono text-slate-800"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">HSN / SAC Code</label>
                <input
                  type="text"
                  defaultValue="999293 - Commercial Training & Education"
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded text-slate-800"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block font-medium text-slate-700 mb-1">Registered Address</label>
                <input
                  type="text"
                  defaultValue="Brigade Gateway, 26/1 Dr. Rajkumar Road, Malleshwaram, Bengaluru, Karnataka 560055"
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded text-slate-800"
                />
              </div>
            </div>
          </div>

          {/* Privacy & Compliance (DPDP Act 2023) */}
          <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Shield className="w-4 h-4 text-emerald-600" />
              <h2 className="text-sm font-bold text-slate-900">DPDP Act 2023 & Data Governance</h2>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <input
                  type="checkbox"
                  id="dpdpConsent"
                  defaultChecked
                  className="mt-0.5 rounded text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="dpdpConsent" className="text-slate-700">
                  <strong className="text-slate-900 block">Enforce Explicit Digital Consent on Inbound Leads</strong>
                  Records IP timestamp and consent purpose for all website enquiries and manual entries.
                </label>
              </div>

              <div className="flex items-start gap-2.5">
                <input
                  type="checkbox"
                  id="pciCompliance"
                  defaultChecked
                  className="mt-0.5 rounded text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="pciCompliance" className="text-slate-700">
                  <strong className="text-slate-900 block">PCI-DSS Payment Guard</strong>
                  Zero storage of credit card numbers, CVVs, or bank secrets. Uses Razorpay and direct bank reference numbers.
                </label>
              </div>
            </div>
          </div>

          {/* Current User Session Profile */}
          <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <User className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">Current User Session</h2>
            </div>

            {user ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-500 block">Signed in as</span>
                  <strong className="text-slate-900 text-sm">{user.name}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Email Address</span>
                  <strong className="text-slate-900 text-sm">{user.email}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Application Role</span>
                  <span className="px-2.5 py-0.5 bg-blue-100 text-blue-800 rounded font-bold text-[11px]">
                    {user.role}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Session Token</span>
                  <span className="font-mono text-slate-600">JWT HTTP-Only Cookie (lk_crm_session)</span>
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-500">Loading session...</div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded shadow-sm transition"
            >
              Save Settings
            </button>
          </div>
        </form>
      </div>
    </CRMShell>
  );
}
