"use client";

import React, { useState, useEffect } from "react";
import { CRMShell } from "@/components/CRMShell";
import {
  Megaphone,
  Globe,
  Link as LinkIcon,
  Copy,
  CheckCircle2,
  Code,
  Layers,
  Send,
  BarChart2,
  Sparkles,
  TrendingUp,
} from "lucide-react";

export default function MarketingPage() {
  const [copiedCurl, setCopiedCurl] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [landingUrl, setLandingUrl] = useState("https://www.learnerskart.com/pmp-certification");
  const [source, setSource] = useState("google_ads");
  const [medium, setMedium] = useState("cpc");
  const [campaign, setCampaign] = useState("pmp_cert_bengaluru_2026");
  const [term, setTerm] = useState("pmp training bangalore");

  const [testName, setTestName] = useState("Corporate Learner");
  const [testEmail, setTestEmail] = useState("learner@enterprise.in");
  const [testPhone, setTestPhone] = useState("+91 98445 91589");
  const [testCourse, setTestCourse] = useState("PMP® - Project Management Professional");
  const [submittingTest, setSubmittingTest] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);

  const generatedUrl = `${landingUrl}?utm_source=${encodeURIComponent(source)}&utm_medium=${encodeURIComponent(
    medium
  )}&utm_campaign=${encodeURIComponent(campaign)}${term ? `&utm_term=${encodeURIComponent(term)}` : ""}`;

  const curlSnippet = `curl -X POST https://crm.learnerskart.com/api/lead-capture \\
  -H "Content-Type: application/json" \\
  -d '{
    "fullName": "Corporate Learner",
    "email": "learner@enterprise.in",
    "phoneNumber": "+91 98445 91589",
    "courseName": "PMP® - Project Management Professional",
    "leadSource": "WEBSITE",
    "utmSource": "google_ads",
    "utmCampaign": "pmp_q1_2026",
    "landingPageUrl": "https://www.learnerskart.com/courses/pmp",
    "consentObtained": true,
    "consentPurpose": "DPDP Act 2023: Contact regarding course details"
  }'`;

  const copyToClipboard = (text: string, type: "curl" | "url") => {
    navigator.clipboard.writeText(text);
    if (type === "curl") {
      setCopiedCurl(true);
      setTimeout(() => setCopiedCurl(false), 2000);
    } else {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    }
  };

  const handleTestCapture = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingTest(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/lead-capture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: testName,
          email: testEmail,
          phoneNumber: testPhone,
          courseName: testCourse,
          leadSource: "WEBSITE",
          utmSource: source,
          utmMedium: medium,
          utmCampaign: campaign,
          landingPageUrl: landingUrl,
          consentObtained: true,
        }),
      });
      const json = await res.json();
      setTestResult(json);
    } catch (e: any) {
      setTestResult({ error: e.message });
    } finally {
      setSubmittingTest(false);
    }
  };

  return (
    <CRMShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-blue-100 text-blue-700 font-bold px-2.5 py-0.5 rounded text-xs tracking-wider uppercase">
                Marketing Integrations
              </span>
              <span className="text-xs text-slate-500">Website & Ad Campaign Tracking</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
              Campaigns & Webhook Ingestion
            </h1>
            <p className="text-sm text-slate-600">
              Generate tracked UTM URLs, manage campaigns, and integrate the public REST endpoint for www.learnerskart.com form submissions.
            </p>
          </div>
        </div>

        {/* 2-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* UTM Campaign Builder */}
          <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Megaphone className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">UTM Campaign URL Builder</h2>
            </div>
            <p className="text-xs text-slate-500">
              Tag landing page links for Google Ads, Facebook Ads, LinkedIn, WhatsApp and organic social posts to accurately track conversion ROI in CRM.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Target Landing Page URL</label>
                <input
                  type="text"
                  value={landingUrl}
                  onChange={(e) => setLandingUrl(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">utm_source</label>
                  <select
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded text-slate-800"
                  >
                    <option value="google_ads">Google Ads</option>
                    <option value="facebook_ads">Facebook Ads</option>
                    <option value="linkedin">LinkedIn</option>
                    <option value="whatsapp">WhatsApp Outreach</option>
                    <option value="newsletter">Email Newsletter</option>
                    <option value="organic">Organic Referral</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">utm_medium</label>
                  <select
                    value={medium}
                    onChange={(e) => setMedium(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded text-slate-800"
                  >
                    <option value="cpc">cpc (Cost Per Click)</option>
                    <option value="display">display banner</option>
                    <option value="social">social media</option>
                    <option value="direct_msg">direct_message</option>
                    <option value="email">email</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">utm_campaign</label>
                  <input
                    type="text"
                    value={campaign}
                    onChange={(e) => setCampaign(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded text-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">utm_term (Keyword)</label>
                  <input
                    type="text"
                    value={term}
                    onChange={(e) => setTerm(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded text-slate-800"
                  />
                </div>
              </div>

              {/* Output Tracked URL */}
              <div className="pt-2">
                <label className="block font-semibold text-slate-800 mb-1">Generated Tracked Campaign URL</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={generatedUrl}
                    className="w-full px-3 py-1.5 bg-slate-100 border border-slate-300 rounded text-slate-700 font-mono text-[11px]"
                  />
                  <button
                    onClick={() => copyToClipboard(generatedUrl, "url")}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold shrink-0 flex items-center gap-1"
                  >
                    {copiedUrl ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedUrl ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Test Lead Capture Ingestion Sandbox */}
          <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Send className="w-4 h-4 text-emerald-600" />
              <h2 className="text-sm font-bold text-slate-900">Website Lead Ingestion Sandbox</h2>
            </div>
            <p className="text-xs text-slate-500">
              Submit a simulated enquiry to test duplicate detection, round-robin sales rep assignment, and automated follow-up creation.
            </p>

            <form onSubmit={handleTestCapture} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={testName}
                  onChange={(e) => setTestName(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={testEmail}
                    onChange={(e) => setTestEmail(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="text"
                    required
                    value={testPhone}
                    onChange={(e) => setTestPhone(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Interested Course</label>
                <select
                  value={testCourse}
                  onChange={(e) => setTestCourse(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded"
                >
                  <option value="PMP® - Project Management Professional">PMP® - Project Management Professional</option>
                  <option value="CSM® - Certified ScrumMaster">CSM® - Certified ScrumMaster</option>
                  <option value="CAPM Exam Prep">CAPM Exam Prep</option>
                  <option value="ITIL 4 Foundation">ITIL 4 Foundation</option>
                  <option value="Lean Six Sigma Green Belt">Lean Six Sigma Green Belt</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={submittingTest}
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded shadow-sm transition flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                {submittingTest ? "Posting Enquiry..." : "Simulate Website Enquiry Submission"}
              </button>
            </form>

            {testResult && (
              <div
                className={`p-3 rounded text-xs border ${
                  testResult.success
                    ? testResult.isDuplicate
                      ? "bg-amber-50 border-amber-200 text-amber-900"
                      : "bg-emerald-50 border-emerald-200 text-emerald-900"
                    : "bg-rose-50 border-rose-200 text-rose-900"
                }`}
              >
                <div className="font-bold flex items-center gap-1 mb-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {testResult.isDuplicate ? "Duplicate Lead Re-enquiry Recorded" : "Lead Successfully Created"}
                </div>
                <div className="text-[11px] font-mono whitespace-pre-wrap">
                  {JSON.stringify(testResult, null, 2)}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* REST API Documentation & Webhook Spec */}
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Code className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">
                REST API Integration Documentation for Webmaster / Developers
              </h2>
            </div>
            <button
              onClick={() => copyToClipboard(curlSnippet, "curl")}
              className="text-xs text-blue-600 hover:underline font-semibold flex items-center gap-1"
            >
              {copiedCurl ? "Copied cURL" : "Copy cURL Snippet"}
            </button>
          </div>

          <p className="text-xs text-slate-600">
            <code>https://www.learnerskart.com</code> is connected to the live webhook endpoint{" "}
            <code>https://crm.learnerskart.com/api/lead-capture</code>. Developers can also use this JSON POST payload to connect additional forms or landing pages, with duplicate detection, DPDP Act 2023 consent capture, auto-assignment to active sales representatives, and initial follow-up scheduling.
          </p>

          <pre className="bg-slate-900 text-slate-100 p-4 rounded text-xs font-mono overflow-x-auto">
            {curlSnippet}
          </pre>
        </div>
      </div>
    </CRMShell>
  );
}
