"use client";

import React, { useState, useEffect } from "react";
import { CRMShell } from "@/components/CRMShell";
import { formatINR, formatISTDate } from "@/lib/utils";
import {
  Users2,
  Plus,
  Download,
  Upload,
  Search,
  Filter,
  PhoneCall,
  Calendar,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  MoreVertical,
  Clock,
  Sparkles,
  GitBranch,
  X,
  FileText,
  UserCheck,
  FileSpreadsheet,
  Link2,
  Trash2,
  Megaphone,
} from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  NEW: "bg-blue-100 text-blue-700 border-blue-200",
  CONTACTED: "bg-purple-100 text-purple-700 border-purple-200",
  INTERESTED: "bg-emerald-100 text-emerald-700 border-emerald-200",
  COUNSELLING_SCHEDULED: "bg-amber-100 text-amber-700 border-amber-200",
  FOLLOW_UP: "bg-indigo-100 text-indigo-700 border-indigo-200",
  NOT_INTERESTED: "bg-slate-100 text-slate-700 border-slate-200",
  LOST: "bg-rose-100 text-rose-700 border-rose-200",
  CONVERTED: "bg-teal-100 text-teal-800 border-teal-300 font-bold",
};

const PRIORITY_BADGES: Record<string, { label: string; color: string }> = {
  LOW: { label: "Low", color: "bg-slate-200 text-slate-700" },
  MEDIUM: { label: "Medium", color: "bg-blue-100 text-blue-700" },
  HIGH: { label: "High", color: "bg-amber-100 text-amber-800 font-semibold" },
  URGENT: { label: "Urgent", color: "bg-rose-100 text-rose-700 font-bold animate-pulse" },
};

export default function LeadsPage() {
  const [leads, setLeads] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [reps, setReps] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [courseFilter, setCourseFilter] = useState("");
  const [repFilter, setRepFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 50;

  // Modals & Panels
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isResourceOpen, setIsResourceOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<any | null>(null);
  const [isConvertOpen, setIsConvertOpen] = useState(false);
  const [isCallOpen, setIsCallOpen] = useState(false);
  const [leadToActOn, setLeadToActOn] = useState<any | null>(null);

  // Forms State
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    whatsappNumber: "",
    designation: "",
    linkedinUrl: "",
    city: "Bengaluru",
    state: "Karnataka",
    interestedCourseId: "",
    assignedSalesRepId: "",
    leadSource: "WEBSITE",
    priority: "MEDIUM",
    expectedRevenue: "16999",
    notes: "",
    consentObtained: true,
  });

  const [resourceData, setResourceData] = useState({
    leadSource: "WEBSITE",
    campaign: "",
    utmSource: "",
    utmMedium: "",
    utmCampaign: "",
    landingPageUrl: "",
    interestedCourseId: "",
    notes: "",
  });

  const [convertData, setConvertData] = useState({
    dealTitle: "",
    dealValue: "16999",
    courseId: "",
    stage: "QUALIFIED",
    companyName: "",
    jobTitle: "",
  });

  const [callData, setCallData] = useState({
    durationSeconds: "180",
    outcome: "INTERESTED",
    discussionNotes: "",
    nextAction: "Schedule Counselling",
    nextFollowUpDate: "",
  });

  const [quickNote, setQuickNote] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Bulk Import State
  const [importMode, setImportMode] = useState<"file" | "gsheet">("file");
  const [importFile, setImportFile] = useState<File | null>(null);
  const [googleSheetUrl, setGoogleSheetUrl] = useState("");
  const [importDistributionMode, setImportDistributionMode] = useState<"ROUND_ROBIN" | "SPECIFIC_REP" | "UNASSIGNED">("ROUND_ROBIN");
  const [importRepId, setImportRepId] = useState("");
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [importResult, setImportResult] = useState<{
    imported: number;
    skippedDuplicates: number;
    errors: string[];
  } | null>(null);

  // Admin-Only Lead Distribution State
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);
  const [isDistributeOpen, setIsDistributeOpen] = useState(false);
  const [distributeScope, setDistributeScope] = useState<"SELECTED" | "UNASSIGNED">("SELECTED");
  const [distributeMode, setDistributeMode] = useState<"ROUND_ROBIN" | "SPECIFIC_REP" | "UNASSIGNED">("ROUND_ROBIN");
  const [distributeRepId, setDistributeRepId] = useState("");
  const [distributing, setDistributing] = useState(false);
  const [distributeError, setDistributeError] = useState<string | null>(null);

  const isAdminUser =
    currentUser?.role === "SUPER_ADMIN" ||
    currentUser?.role === "ADMIN" ||
    currentUser?.role === "SALES_MANAGER";
  const isMarketingUser = currentUser?.role === "MARKETING";
  const isSalesRepUser = currentUser?.role === "SALES_REPRESENTATIVE";

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (statusFilter) params.set("status", statusFilter);
      if (sourceFilter) params.set("source", sourceFilter);
      if (courseFilter) params.set("courseId", courseFilter);
      if (repFilter) params.set("assignedRepId", repFilter);

      const res = await fetch(`/api/leads?${params.toString()}`);
      const data = await res.json();
      if (res.ok) {
        setLeads(data.leads || []);
        setCurrentPage(1);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchMetadata = async () => {
    try {
      const meRes = await fetch("/api/auth/me");
      const meData = await meRes.json().catch(() => null);
      const userObj = meData?.user || null;
      setCurrentUser(userObj);

      const courseRes = await fetch("/api/courses");
      if (courseRes.ok) {
        const cData = await courseRes.json();
        setCourses(cData.courses || []);
      }

      if (
        userObj?.role === "SUPER_ADMIN" ||
        userObj?.role === "ADMIN" ||
        userObj?.role === "SALES_MANAGER"
      ) {
        const empRes = await fetch("/api/employees");
        if (empRes.ok) {
          const eData = await empRes.json();
          setReps((eData.employees || []).filter((e: any) => e.role === "SALES_REPRESENTATIVE" && e.isActive !== false));
        }
      }
    } catch {}
  };

  useEffect(() => {
    fetchMetadata();
  }, []);

  useEffect(() => {
    fetchLeads();
  }, [search, statusFilter, sourceFilter, courseFilter, repFilter]);

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create lead");
      }
      setIsAddOpen(false);
      setFormData({
        fullName: "",
        email: "",
        phoneNumber: "",
        whatsappNumber: "",
        designation: "",
        linkedinUrl: "",
        city: "Bengaluru",
        state: "Karnataka",
        interestedCourseId: "",
        assignedSalesRepId: "",
        leadSource: "WEBSITE",
        priority: "MEDIUM",
        expectedRevenue: "16999",
        notes: "",
        consentObtained: true,
      });
      setActionSuccess(`Lead created successfully (${data.lead.leadCode})!`);
      setTimeout(() => setActionSuccess(null), 4000);
      fetchLeads();
    } catch (err: any) {
      setFormError(err.message);
    }
  };

  const handleConvertLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadToActOn) return;
    try {
      const res = await fetch(`/api/leads/${leadToActOn.id}/convert`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...convertData,
          courseId: convertData.courseId || leadToActOn.interestedCourseId,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Conversion failed");

      setIsConvertOpen(false);
      setActionSuccess(`Lead converted! Created Deal ${data.deal.dealCode} and Contact ${data.contact.contactCode}.`);
      setTimeout(() => setActionSuccess(null), 4000);
      fetchLeads();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleLogCall = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadToActOn) return;
    try {
      const res = await fetch("/api/calls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId: leadToActOn.id,
          phoneNumber: leadToActOn.phoneNumber,
          ...callData,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to log call");

      setIsCallOpen(false);
      setActionSuccess(`Call logged successfully for ${leadToActOn.fullName}!`);
      setTimeout(() => setActionSuccess(null), 4000);
      fetchLeads();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleAddQuickNote = async () => {
    if (!selectedLead || !quickNote.trim()) return;
    try {
      const res = await fetch(`/api/leads/${selectedLead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ addNote: quickNote.trim() }),
      });
      if (res.ok) {
        setQuickNote("");
        // Refresh selected lead details
        const refreshed = await fetch(`/api/leads/${selectedLead.id}`).then((r) => r.json());
        setSelectedLead(refreshed.lead);
        fetchLeads();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleReassignLead = async (leadId: string, assignedSalesRepId: string) => {
    try {
      const res = await fetch(`/api/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignedSalesRepId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to assign lead");

      if (selectedLead?.id === leadId) {
        const refreshed = await fetch(`/api/leads/${leadId}`).then((r) => r.json());
        setSelectedLead(refreshed.lead);
      }
      setActionSuccess("Lead assigned to Sales Representative!");
      setTimeout(() => setActionSuccess(null), 3500);
      fetchLeads();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDistributeLeads = async (e: React.FormEvent) => {
    e.preventDefault();
    setDistributeError(null);
    if (distributeScope === "SELECTED" && selectedLeadIds.length === 0) {
      setDistributeError("Please select at least one lead or choose 'All Unassigned Leads'.");
      return;
    }
    if (distributeMode === "SPECIFIC_REP" && !distributeRepId) {
      setDistributeError("Please choose a target Sales Representative.");
      return;
    }

    setDistributing(true);
    try {
      const res = await fetch("/api/leads/distribute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadIds: distributeScope === "SELECTED" ? selectedLeadIds : undefined,
          distributeAllUnassigned: distributeScope === "UNASSIGNED",
          mode: distributeMode,
          assignedSalesRepId: distributeMode === "SPECIFIC_REP" ? distributeRepId : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to distribute leads");

      setIsDistributeOpen(false);
      setSelectedLeadIds([]);
      setActionSuccess(`Distributed ${data.distributed} lead(s) successfully!`);
      setTimeout(() => setActionSuccess(null), 4500);
      fetchLeads();
    } catch (err: any) {
      setDistributeError(err.message || "Distribution failed");
    } finally {
      setDistributing(false);
    }
  };

  const handleUpdateLeadStatus = async (leadId: string, leadStatus: string) => {
    try {
      const res = await fetch(`/api/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update status");

      if (isSalesRepUser && (leadStatus === "LOST" || leadStatus === "NOT_INTERESTED")) {
        setSelectedLead(null);
      } else if (selectedLead?.id === leadId) {
        const refreshed = await fetch(`/api/leads/${leadId}`).then((r) => r.json());
        setSelectedLead(refreshed.lead);
      }
      setActionSuccess(`Status updated to ${leadStatus.replace("_", " ")}.`);
      setTimeout(() => setActionSuccess(null), 3500);
      fetchLeads();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeleteLead = async (leadId: string, name: string) => {
    if (!confirm(`Delete lead "${name}"? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/leads/${leadId}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete lead");

      if (selectedLead?.id === leadId) setSelectedLead(null);
      setActionSuccess(`Lead "${name}" deleted.`);
      setTimeout(() => setActionSuccess(null), 3500);
      fetchLeads();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const openResourceEditor = (lead: any) => {
    setLeadToActOn(lead);
    setResourceData({
      leadSource: lead.leadSource || "WEBSITE",
      campaign: lead.campaign || "",
      utmSource: lead.utmSource || "",
      utmMedium: lead.utmMedium || "",
      utmCampaign: lead.utmCampaign || "",
      landingPageUrl: lead.landingPageUrl || "",
      interestedCourseId: lead.interestedCourseId || "",
      notes: lead.notes || "",
    });
    setIsResourceOpen(true);
  };

  const handleUpdateResources = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadToActOn) return;
    try {
      const res = await fetch(`/api/leads/${leadToActOn.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(resourceData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update lead resources");

      setIsResourceOpen(false);
      if (selectedLead?.id === leadToActOn.id) {
        const refreshed = await fetch(`/api/leads/${leadToActOn.id}`).then((r) => r.json());
        setSelectedLead(refreshed.lead);
      }
      setActionSuccess(`Updated resources & attribution for ${leadToActOn.fullName}.`);
      setTimeout(() => setActionSuccess(null), 4000);
      fetchLeads();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleBulkImport = async (e: React.FormEvent) => {
    e.preventDefault();
    setImportError(null);
    setImportResult(null);

    if (importMode === "file" && !importFile) {
      setImportError("Please select an Excel (.xlsx, .xls) or CSV (.csv) file.");
      return;
    }
    if (importMode === "gsheet" && !googleSheetUrl.trim()) {
      setImportError("Please paste a valid Google Sheets link.");
      return;
    }

    setImporting(true);
    try {
      let res: Response;
      if (importMode === "file" && importFile) {
        const fd = new FormData();
        fd.append("file", importFile);
        if (isAdminUser) {
          fd.append("distributionMode", importDistributionMode);
          if (importDistributionMode === "SPECIFIC_REP" && importRepId) {
            fd.append("assignedSalesRepId", importRepId);
          }
        }
        res = await fetch("/api/leads/import", {
          method: "POST",
          body: fd,
        });
      } else {
        res = await fetch("/api/leads/import", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            googleSheetUrl: googleSheetUrl.trim(),
            ...(isAdminUser
              ? {
                  distributionMode: importDistributionMode,
                  assignedSalesRepId: importDistributionMode === "SPECIFIC_REP" ? importRepId : undefined,
                }
              : {}),
          }),
        });
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to import leads");

      setImportResult({
        imported: data.imported || 0,
        skippedDuplicates: data.skippedDuplicates || 0,
        errors: data.errors || [],
      });
      setActionSuccess(
        `Bulk import finished: ${data.imported || 0} imported, ${data.skippedDuplicates || 0} duplicates skipped.`
      );
      setTimeout(() => setActionSuccess(null), 5000);
      fetchLeads();
    } catch (err: any) {
      setImportError(err.message || "Failed to import file");
    } finally {
      setImporting(false);
    }
  };

  const downloadSampleTemplate = () => {
    const csv =
      "Full Name,Email,Phone Number,Course,City,Source,Priority,Notes\n" +
      "Ananya Rao,ananya.rao@company.com,+91 98445 91589,PMP,Bengaluru,WEBSITE,HIGH,Interested in weekend batch\n";
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "learnerskart_leads_template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <CRMShell>
      <div className="space-y-5 max-w-7xl mx-auto">
        {/* Toast Alert */}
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

        {/* Header & Primary Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                Lead Management
              </h1>
              <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-blue-100 text-blue-700">
                {leads.length} Records
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Capture, qualify, counsel, and convert prospective learners into enrolments
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <a
              href="/api/leads/export"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg border border-slate-300 transition-colors"
            >
              <Download className="w-4 h-4 text-slate-500" />
              <span>Export CSV</span>
            </a>

            {(isAdminUser || isMarketingUser) && (
              <button
                onClick={() => setIsImportOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg border border-slate-300 transition-colors"
              >
                <Upload className="w-4 h-4 text-slate-500" />
                <span>Bulk Import</span>
              </button>
            )}

            {isAdminUser && (
              <button
                onClick={() => {
                  setDistributeError(null);
                  setDistributeScope(selectedLeadIds.length > 0 ? "SELECTED" : "UNASSIGNED");
                  setIsDistributeOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg border border-indigo-200 transition-colors"
              >
                <UserCheck className="w-4 h-4 text-indigo-600" />
                <span>
                  {selectedLeadIds.length > 0
                    ? `Distribute (${selectedLeadIds.length})`
                    : "Distribute Leads"}
                </span>
              </button>
            )}

            <button
              onClick={() => setIsAddOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm shadow-blue-500/25 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Lead</span>
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, phone, city..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-800"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-800 font-medium"
          >
            <option value="">All Active Statuses</option>
            <option value="NEW">New</option>
            <option value="CONTACTED">Contacted</option>
            <option value="INTERESTED">Interested</option>
            <option value="COUNSELLING_SCHEDULED">Counselling Scheduled</option>
            <option value="FOLLOW_UP">Follow-up Required</option>
            {!isSalesRepUser && <option value="NOT_INTERESTED">Not Interested (Dead)</option>}
            {!isSalesRepUser && <option value="LOST">Lost (Dead)</option>}
            <option value="CONVERTED">Converted</option>
          </select>

          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-800 font-medium"
          >
            <option value="">All Lead Sources</option>
            <option value="WEBSITE">Website</option>
            <option value="GOOGLE_ADS">Google Ads</option>
            <option value="FACEBOOK_ADS">Facebook Ads</option>
            <option value="INSTAGRAM">Instagram</option>
            <option value="LINKEDIN">LinkedIn</option>
            <option value="WHATSAPP">WhatsApp</option>
            <option value="REFERRAL">Referral</option>
            <option value="PHONE_CALL">Phone Call</option>
            <option value="ORGANIC_SEARCH">Organic Search</option>
          </select>

          {isAdminUser && (
            <select
              value={repFilter}
              onChange={(e) => setRepFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-800 font-medium"
            >
              <option value="">All Sales Reps</option>
              <option value="UNASSIGNED">Unassigned Leads Only</option>
              {reps.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.designation || r.name} ({r.email})
                </option>
              ))}
            </select>
          )}

          <div className="flex items-center justify-between text-xs text-slate-500 px-2">
            <span>
              Showing <strong className="text-slate-800">{leads.length}</strong> leads
            </span>
            {(search || statusFilter || sourceFilter || repFilter) && (
              <button
                onClick={() => {
                  setSearch("");
                  setStatusFilter("");
                  setSourceFilter("");
                  setRepFilter("");
                }}
                className="text-blue-600 hover:underline font-semibold"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Leads Table */}
        {(() => {
          const totalPages = Math.max(1, Math.ceil(leads.length / PAGE_SIZE));
          const safePage = Math.min(currentPage, totalPages);
          const startIdx = (safePage - 1) * PAGE_SIZE;
          const paginatedLeads = leads.slice(startIdx, startIdx + PAGE_SIZE);
          const allPageSelected =
            paginatedLeads.length > 0 && paginatedLeads.every((l) => selectedLeadIds.includes(l.id));

          return (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto lg:overflow-x-hidden">
                <table className="w-full min-w-[920px] lg:min-w-0 table-fixed text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                      {isAdminUser && (
                        <th className="py-3 px-2 w-[3%]">
                          <input
                            type="checkbox"
                            checked={allPageSelected}
                            onChange={(e) => {
                              const pageIds = paginatedLeads.map((l) => l.id);
                              setSelectedLeadIds((prev) =>
                                e.target.checked
                                  ? Array.from(new Set([...prev, ...pageIds]))
                                  : prev.filter((id) => !pageIds.includes(id))
                              );
                            }}
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                            title="Select Visible Page Leads"
                          />
                        </th>
                      )}
                      <th
                        className={`py-3 px-2 ${
                          isAdminUser ? "w-[24.5%]" : isMarketingUser ? "w-[35%]" : "w-[31%]"
                        }`}
                      >
                        Lead ID & Name
                      </th>
                      <th className="py-3 px-1.5 w-[12.5%]">Course & Fee</th>
                      <th className="py-3 px-1.5 w-[8%]">Source</th>
                      <th className="py-3 px-1.5 w-[7%]">Status</th>
                      <th className="py-3 px-1.5 w-[6.5%]">Priority</th>
                      <th className="py-3 px-1.5 w-[10.5%]">Assigned Rep</th>
                      <th className="py-3 px-1.5 w-[9%] whitespace-nowrap">Follow-up Due</th>
                      <th
                        className={`py-3 px-2 text-right ${
                          isAdminUser ? "w-[19%]" : isMarketingUser ? "w-[11%]" : "w-[15%]"
                        }`}
                      >
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {loading ? (
                      <tr>
                        <td colSpan={isAdminUser ? 9 : 8} className="py-12 text-center text-slate-400">
                          <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                          Loading leads...
                        </td>
                      </tr>
                    ) : paginatedLeads.length === 0 ? (
                      <tr>
                        <td colSpan={isAdminUser ? 9 : 8} className="py-12 text-center text-slate-400">
                          <Users2 className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                          <p className="font-semibold text-slate-700">No leads found</p>
                          <p className="text-xs text-slate-400 mt-1">
                            Try adjusting your filters or click &quot;+ Add New Lead&quot; above.
                          </p>
                        </td>
                      </tr>
                    ) : (
                      paginatedLeads.map((l) => (
                        <tr
                          key={l.id}
                          className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                          onClick={() => setSelectedLead(l)}
                        >
                          {isAdminUser && (
                            <td className="py-2.5 px-2" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                checked={selectedLeadIds.includes(l.id)}
                                onChange={(e) => {
                                  setSelectedLeadIds((prev) =>
                                    e.target.checked
                                      ? [...prev, l.id]
                                      : prev.filter((id) => id !== l.id)
                                  );
                                }}
                                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                              />
                            </td>
                          )}
                          <td className="py-2.5 px-2 min-w-0">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="shrink-0 whitespace-nowrap text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                                {l.leadCode}
                              </span>
                              <span
                                className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate"
                                title={l.fullName}
                              >
                                {l.fullName}
                              </span>
                            </div>
                            <div
                              className="text-[11px] text-slate-500 mt-0.5 truncate"
                              title={`${l.email} • ${l.phoneNumber}${l.city ? ` (${l.city})` : ""}`}
                            >
                              {l.email} • {l.phoneNumber}
                              {l.city ? ` (${l.city})` : ""}
                            </div>
                            {(l.designation || l.linkedinUrl) && (
                              <div className="text-[10px] mt-0.5 flex items-center gap-1.5 min-w-0">
                                {l.designation && (
                                  <span
                                    className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100 font-medium truncate max-w-[130px]"
                                    title={l.designation}
                                  >
                                    {l.designation}
                                  </span>
                                )}
                                {l.linkedinUrl && (
                                  <a
                                    href={l.linkedinUrl.startsWith("http") ? l.linkedinUrl : `https://${l.linkedinUrl}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="shrink-0 font-semibold text-blue-600 hover:underline inline-flex items-center gap-0.5"
                                  >
                                    <Link2 className="w-3 h-3" />
                                    LinkedIn
                                  </a>
                                )}
                              </div>
                            )}
                          </td>

                          <td className="py-2.5 px-1.5 min-w-0">
                            <div
                              className="font-medium text-slate-800 truncate text-[11px]"
                              title={l.course?.name || "General Enquiry"}
                            >
                              {l.course?.name || "General Enquiry"}
                            </div>
                            <div className="text-[11px] font-bold text-blue-600 mt-0.5 truncate">
                              {formatINR(l.expectedRevenue || l.course?.basePrice || 0)}
                            </div>
                          </td>

                          <td className="py-2.5 px-1.5 min-w-0">
                            <span
                              className="inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200 truncate max-w-full"
                              title={l.leadSource}
                            >
                              {l.leadSource}
                            </span>
                            {l.campaign && (
                              <div className="text-[10px] text-slate-400 truncate mt-0.5" title={l.campaign}>
                                {l.campaign}
                              </div>
                            )}
                          </td>

                          <td className="py-2.5 px-1.5 min-w-0">
                            <span
                              className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border truncate max-w-full ${
                                STATUS_COLORS[l.leadStatus] || "bg-slate-100 text-slate-700"
                              }`}
                              title={l.leadStatus.replace("_", " ")}
                            >
                              {l.leadStatus.replace("_", " ")}
                            </span>
                          </td>

                          <td className="py-2.5 px-1.5 min-w-0">
                            <span
                              className={`inline-block px-1.5 py-0.5 rounded text-[10px] whitespace-nowrap ${
                                PRIORITY_BADGES[l.priority]?.color || "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {PRIORITY_BADGES[l.priority]?.label || l.priority}
                            </span>
                          </td>

                          <td className="py-2.5 px-1.5 min-w-0" onClick={(e) => isAdminUser && e.stopPropagation()}>
                            {isAdminUser ? (
                              <select
                                value={l.assignedSalesRepId || ""}
                                onChange={(e) => handleReassignLead(l.id, e.target.value)}
                                className="w-full px-1.5 py-1 text-[11px] font-medium bg-slate-50 hover:bg-white border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 truncate"
                                title={
                                  l.assignedSalesRep
                                    ? `${l.assignedSalesRep.name} (${l.assignedSalesRep.email})`
                                    : "Assign or distribute lead to a Sales Representative"
                                }
                              >
                                <option value="">Unassigned</option>
                                {reps.map((r) => (
                                  <option key={r.id} value={r.id}>
                                    {r.designation || r.name}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <>
                                <div className="text-slate-800 font-medium truncate text-[11px]">
                                  {l.assignedSalesRep?.name || "Unassigned"}
                                </div>
                                <div className="text-[10px] text-slate-400 truncate">
                                  {l.assignedSalesRep?.email}
                                </div>
                              </>
                            )}
                          </td>

                          <td className="py-2.5 px-1.5 min-w-0">
                            <div className="text-slate-700 font-medium flex items-center gap-1 whitespace-nowrap text-[11px]">
                              <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>{formatISTDate(l.nextFollowUpDate)}</span>
                            </div>
                          </td>

                          <td className="py-2.5 px-2 text-right" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-1 whitespace-nowrap">
                              {(isMarketingUser || isAdminUser) && (
                                <button
                                  onClick={() => openResourceEditor(l)}
                                  className="px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 rounded border border-amber-200 transition-colors inline-flex items-center gap-0.5 shrink-0"
                                  title="Update Lead Resources (Source, Campaign, UTM)"
                                >
                                  <Megaphone className="w-3 h-3" />
                                  <span>Resources</span>
                                </button>
                              )}

                              {!isMarketingUser && (
                                <button
                                  onClick={() => {
                                    setLeadToActOn(l);
                                    setCallData({
                                      durationSeconds: "180",
                                      outcome: "INTERESTED",
                                      discussionNotes: "",
                                      nextAction: "Follow up",
                                      nextFollowUpDate: "",
                                    });
                                    setIsCallOpen(true);
                                  }}
                                  className="p-1 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded transition-colors shrink-0"
                                  title="Log Call"
                                >
                                  <PhoneCall className="w-3.5 h-3.5" />
                                </button>
                              )}

                              {!isMarketingUser && l.leadStatus !== "CONVERTED" && (
                                <button
                                  onClick={() => {
                                    setLeadToActOn(l);
                                    setConvertData({
                                      dealTitle: `${l.fullName} - ${l.course?.name || "Certification"} Deal`,
                                      dealValue: String(l.expectedRevenue || l.course?.basePrice || 16999),
                                      courseId: l.interestedCourseId || "",
                                      stage: "QUALIFIED",
                                      companyName: "",
                                      jobTitle: l.designation || "",
                                    });
                                    setIsConvertOpen(true);
                                  }}
                                  className="px-1.5 py-0.5 text-[10px] font-bold text-blue-600 hover:bg-blue-50 rounded border border-blue-200 transition-colors inline-flex items-center gap-0.5 shrink-0"
                                  title="Convert to Contact & Sales Deal"
                                >
                                  <GitBranch className="w-3 h-3" />
                                  <span>Convert</span>
                                </button>
                              )}

                              {isAdminUser && (
                                <button
                                  onClick={() => handleDeleteLead(l.id, l.fullName)}
                                  className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors shrink-0"
                                  title="Delete Lead"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination Footer */}
              {leads.length > PAGE_SIZE && (
                <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-600">
                  <span>
                    Showing <strong>{startIdx + 1}</strong>–<strong>{Math.min(startIdx + PAGE_SIZE, leads.length)}</strong> of{" "}
                    <strong>{leads.length}</strong> leads
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={safePage <= 1}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 font-semibold"
                    >
                      Previous
                    </button>
                    <span className="font-semibold text-slate-700">
                      Page {safePage} of {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      disabled={safePage >= totalPages}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 font-semibold"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* Modal: Add Lead */}
        {isAddOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 animate-in fade-in zoom-in-95">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                    <Plus className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Add New Lead</h3>
                    <p className="text-xs text-slate-500">Record learner inquiry details with DPDP consent</p>
                  </div>
                </div>
                <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-slate-700">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {formError && (
                <div className="m-6 mb-0 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleCreateLead} className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      placeholder="e.g. Ramesh Chandra"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email Address
                    </label>
                    <input
                      type="text"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="ramesh@company.com"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      value={formData.phoneNumber}
                      onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                      placeholder="+91 98450 12345"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      WhatsApp Number
                    </label>
                    <input
                      type="text"
                      value={formData.whatsappNumber}
                      onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })}
                      placeholder="+91 98450 12345"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Designation
                    </label>
                    <input
                      type="text"
                      value={formData.designation}
                      onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                      placeholder="e.g. Project Manager"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      LinkedIn URL
                    </label>
                    <input
                      type="text"
                      value={formData.linkedinUrl}
                      onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
                      placeholder="https://www.linkedin.com/in/username"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      placeholder="Bengaluru"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Lead Source
                    </label>
                    <select
                      value={formData.leadSource}
                      onChange={(e) => setFormData({ ...formData, leadSource: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    >
                      <option value="WEBSITE">Website Form</option>
                      <option value="GOOGLE_ADS">Google Ads</option>
                      <option value="FACEBOOK_ADS">Facebook Ads</option>
                      <option value="LINKEDIN">LinkedIn</option>
                      <option value="WHATSAPP">WhatsApp</option>
                      <option value="PHONE_CALL">Phone Call</option>
                      <option value="REFERRAL">Referral</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Priority
                    </label>
                    <select
                      value={formData.priority}
                      onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                      <option value="URGENT">Urgent</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Expected Revenue (INR)
                    </label>
                    <input
                      type="number"
                      value={formData.expectedRevenue}
                      onChange={(e) => setFormData({ ...formData, expectedRevenue: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Interested Course
                    </label>
                    <select
                      value={formData.interestedCourseId}
                      onChange={(e) => setFormData({ ...formData, interestedCourseId: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    >
                      <option value="">General Enquiry</option>
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {isAdminUser && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Assign to Sales Representative
                      </label>
                      <select
                        value={formData.assignedSalesRepId}
                        onChange={(e) => setFormData({ ...formData, assignedSalesRepId: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-medium"
                      >
                        <option value="">Auto Round-Robin Assignment</option>
                        <option value="UNASSIGNED">Leave Unassigned (Distribute Later)</option>
                        {reps.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.designation || r.name} ({r.email})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Discussion Notes
                  </label>
                  <textarea
                    rows={2}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Candidate background, years of experience, target exam date..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>

                {/* DPDP Act 2023 Consent Checkbox */}
                <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    id="consentCheck"
                    checked={formData.consentObtained}
                    onChange={(e) => setFormData({ ...formData, consentObtained: e.target.checked })}
                    className="mt-0.5 rounded text-blue-600 focus:ring-blue-500"
                  />
                  <label htmlFor="consentCheck" className="text-xs text-slate-700 leading-snug">
                    <strong className="text-blue-900">DPDP Act 2023 Consent Recorded:</strong> Learner has consented to receive training consultation, syllabus brochures, and course updates via phone, email, and WhatsApp.
                  </label>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm shadow-blue-500/25 transition-all"
                  >
                    Save & Assign Lead
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Update Lead Resources (Marketing / Admin) */}
        {isResourceOpen && leadToActOn && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-amber-50">
                <div className="flex items-center gap-2.5">
                  <Megaphone className="w-5 h-5 text-amber-600" />
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Update Lead Resources & Attribution
                    </h3>
                    <p className="text-xs text-slate-500">
                      {leadToActOn.leadCode} • {leadToActOn.fullName}
                    </p>
                  </div>
                </div>
                <button onClick={() => setIsResourceOpen(false)} className="text-slate-400 hover:text-slate-700">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleUpdateResources} className="p-6 space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Lead Source</label>
                    <select
                      value={resourceData.leadSource}
                      onChange={(e) => setResourceData({ ...resourceData, leadSource: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
                    >
                      <option value="WEBSITE">Website</option>
                      <option value="GOOGLE_ADS">Google Ads</option>
                      <option value="FACEBOOK_ADS">Facebook Ads</option>
                      <option value="INSTAGRAM">Instagram</option>
                      <option value="LINKEDIN">LinkedIn</option>
                      <option value="WHATSAPP">WhatsApp</option>
                      <option value="REFERRAL">Referral</option>
                      <option value="ORGANIC_SEARCH">Organic Search</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Course Resource</label>
                    <select
                      value={resourceData.interestedCourseId}
                      onChange={(e) => setResourceData({ ...resourceData, interestedCourseId: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
                    >
                      <option value="">General Enquiry</option>
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Campaign</label>
                    <input
                      type="text"
                      value={resourceData.campaign}
                      onChange={(e) => setResourceData({ ...resourceData, campaign: e.target.value })}
                      placeholder="e.g. pmp_dec_2026"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">UTM Source</label>
                    <input
                      type="text"
                      value={resourceData.utmSource}
                      onChange={(e) => setResourceData({ ...resourceData, utmSource: e.target.value })}
                      placeholder="e.g. google"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">UTM Medium</label>
                    <input
                      type="text"
                      value={resourceData.utmMedium}
                      onChange={(e) => setResourceData({ ...resourceData, utmMedium: e.target.value })}
                      placeholder="e.g. cpc"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">UTM Campaign</label>
                    <input
                      type="text"
                      value={resourceData.utmCampaign}
                      onChange={(e) => setResourceData({ ...resourceData, utmCampaign: e.target.value })}
                      placeholder="e.g. winter_batch"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Landing Page URL</label>
                  <input
                    type="text"
                    value={resourceData.landingPageUrl}
                    onChange={(e) => setResourceData({ ...resourceData, landingPageUrl: e.target.value })}
                    placeholder="https://www.learnerskart.com/..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Resource Notes</label>
                  <textarea
                    rows={2}
                    value={resourceData.notes}
                    onChange={(e) => setResourceData({ ...resourceData, notes: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsResourceOpen(false)}
                    className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-sm"
                  >
                    Save Resource Update
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Bulk Import (Excel, CSV, Google Sheets) — Admin & Marketing Only */}
        {isImportOpen && (isAdminUser || isMarketingUser) && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-blue-100 text-blue-700">
                    <FileSpreadsheet className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Bulk Import Leads
                    </h3>
                    <p className="text-xs text-slate-500">
                      Supports Excel (.xlsx, .xls), CSV (.csv), and Google Sheets
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setIsImportOpen(false);
                    setImportError(null);
                    setImportResult(null);
                  }}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleBulkImport} className="p-6 space-y-4">
                {/* Mode Switcher */}
                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
                  <button
                    type="button"
                    onClick={() => {
                      setImportMode("file");
                      setImportError(null);
                    }}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                      importMode === "file"
                        ? "bg-white text-blue-700 shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Excel / CSV File</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setImportMode("gsheet");
                      setImportError(null);
                    }}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                      importMode === "gsheet"
                        ? "bg-white text-emerald-700 shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    <span>Google Sheets URL</span>
                  </button>
                </div>

                {importError && (
                  <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{importError}</span>
                  </div>
                )}

                {importResult && (
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs space-y-1">
                    <p className="font-bold text-emerald-900">Import Summary</p>
                    <p className="text-emerald-800">
                      • <strong>{importResult.imported}</strong> new leads imported & assigned
                    </p>
                    <p className="text-slate-700">
                      • <strong>{importResult.skippedDuplicates}</strong> duplicates skipped (matching email)
                    </p>
                    {importResult.errors.length > 0 && (
                      <p className="text-rose-700">
                        • <strong>{importResult.errors.length}</strong> row(s) skipped:{" "}
                        {importResult.errors.slice(0, 2).join("; ")}
                      </p>
                    )}
                  </div>
                )}

                {importMode === "file" ? (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Choose Excel or CSV File *
                    </label>
                    <label className="flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-xl bg-slate-50 hover:bg-blue-50/40 cursor-pointer transition-colors p-4 text-center">
                      <FileSpreadsheet className="w-8 h-8 text-blue-600 mb-2" />
                      {importFile ? (
                        <div>
                          <p className="text-xs font-bold text-slate-800">{importFile.name}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {(importFile.size / 1024).toFixed(1)} KB • Click to change file
                          </p>
                        </div>
                      ) : (
                        <div>
                          <p className="text-xs font-semibold text-slate-700">
                            Click to select a file from your computer
                          </p>
                          <p className="text-[11px] text-slate-500 mt-1">
                            Allowed formats: <strong>.xlsx</strong>, <strong>.xls</strong>, <strong>.csv</strong>, <strong>.ods</strong>
                          </p>
                        </div>
                      )}
                      <input
                        type="file"
                        accept=".csv,.xlsx,.xls,.ods,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0] || null;
                          setImportFile(file);
                          setImportError(null);
                        }}
                      />
                    </label>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-slate-700">
                      Google Sheets Share Link *
                    </label>
                    <input
                      type="url"
                      value={googleSheetUrl}
                      onChange={(e) => setGoogleSheetUrl(e.target.value)}
                      placeholder="https://docs.google.com/spreadsheets/d/..."
                      className="w-full px-3 py-2.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                    />
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Make sure the Google Sheet sharing is set to{" "}
                      <strong>Anyone with the link (Viewer)</strong>, or download it from Google Sheets as{" "}
                      <strong>Excel (.xlsx) / CSV (.csv)</strong> and upload via the first tab.
                    </p>
                  </div>
                )}

                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2 text-[11px] text-slate-600">
                  <span>
                    Columns supported: <strong>Full Name, Email, Phone Number</strong>, Course, City, Source, Notes
                  </span>
                  <button
                    type="button"
                    onClick={downloadSampleTemplate}
                    className="text-blue-600 hover:underline font-semibold shrink-0"
                  >
                    Sample CSV
                  </button>
                </div>

                {isAdminUser ? (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Lead Distribution (Admin Only)
                    </label>
                    <select
                      value={
                        importDistributionMode === "SPECIFIC_REP"
                          ? importRepId
                          : importDistributionMode
                      }
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === "ROUND_ROBIN" || val === "UNASSIGNED") {
                          setImportDistributionMode(val);
                          setImportRepId("");
                        } else {
                          setImportDistributionMode("SPECIFIC_REP");
                          setImportRepId(val);
                        }
                      }}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-medium bg-white"
                    >
                      <option value="ROUND_ROBIN">Auto Round-Robin across Sales Representatives</option>
                      <option value="UNASSIGNED">Leave Unassigned (Distribute Later)</option>
                      {reps.map((r) => (
                        <option key={r.id} value={r.id}>
                          Assign all to {r.designation || r.name} ({r.email})
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="p-2.5 rounded-lg bg-blue-50 border border-blue-200 text-[11px] text-blue-800">
                    Imported leads are saved as <strong>Unassigned</strong> so Admin can distribute them to Sales Representatives.
                  </div>
                )}

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsImportOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={importing}
                    className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm disabled:opacity-50 flex items-center gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{importing ? "Importing..." : "Start Import"}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Distribute Leads (Admin Only) */}
        {isDistributeOpen && isAdminUser && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-indigo-50">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-indigo-100 text-indigo-700">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Distribute Leads to Sales Reps
                    </h3>
                    <p className="text-xs text-slate-500">
                      Admin-only lead assignment and round-robin balancing
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setIsDistributeOpen(false);
                    setDistributeError(null);
                  }}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleDistributeLeads} className="p-6 space-y-4">
                {distributeError && (
                  <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{distributeError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Which Leads to Distribute
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDistributeScope("SELECTED")}
                      className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-colors ${
                        distributeScope === "SELECTED"
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      Selected ({selectedLeadIds.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setDistributeScope("UNASSIGNED")}
                      className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-colors ${
                        distributeScope === "UNASSIGNED"
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      All Unassigned Leads
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Distribution Method
                  </label>
                  <select
                    value={distributeMode}
                    onChange={(e) => setDistributeMode(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 font-medium bg-white"
                  >
                    <option value="ROUND_ROBIN">Even Round-Robin Across Active Sales Reps</option>
                    <option value="SPECIFIC_REP">Assign All to Specific Sales Representative</option>
                    <option value="UNASSIGNED">Mark Unassigned</option>
                  </select>
                </div>

                {distributeMode === "SPECIFIC_REP" && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Target Sales Representative *
                    </label>
                    <select
                      value={distributeRepId}
                      onChange={(e) => setDistributeRepId(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 font-medium bg-white"
                    >
                      <option value="">Select Sales Representative...</option>
                      {reps.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.designation || r.name} ({r.email})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsDistributeOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={distributing}
                    className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm disabled:opacity-50 flex items-center gap-1.5"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>{distributing ? "Distributing..." : "Distribute Leads"}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Convert to Deal */}
        {isConvertOpen && leadToActOn && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-blue-50">
                <div className="flex items-center gap-2">
                  <GitBranch className="w-5 h-5 text-blue-600" />
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Convert Lead to Sales Deal
                    </h3>
                    <p className="text-xs text-slate-500">
                      Creates a verified Contact record and active Pipeline Deal
                    </p>
                  </div>
                </div>
                <button onClick={() => setIsConvertOpen(false)} className="text-slate-400 hover:text-slate-700">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleConvertLead} className="p-6 space-y-4">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                  <p className="font-semibold text-slate-800">{leadToActOn.fullName}</p>
                  <p className="text-slate-500">{leadToActOn.email} • {leadToActOn.phoneNumber}</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Deal Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={convertData.dealTitle}
                    onChange={(e) => setConvertData({ ...convertData, dealTitle: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Deal Value (INR) *
                    </label>
                    <input
                      type="number"
                      required
                      value={convertData.dealValue}
                      onChange={(e) => setConvertData({ ...convertData, dealValue: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Initial Stage
                    </label>
                    <select
                      value={convertData.stage}
                      onChange={(e) => setConvertData({ ...convertData, stage: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    >
                      <option value="QUALIFIED">Qualified</option>
                      <option value="COUNSELLING_DONE">Counselling Done</option>
                      <option value="QUOTE_SENT">Quote Sent</option>
                      <option value="PAYMENT_PENDING">Payment Pending</option>
                      <option value="WON">Won (Auto-Enrol)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Company Name
                    </label>
                    <input
                      type="text"
                      value={convertData.companyName}
                      onChange={(e) => setConvertData({ ...convertData, companyName: e.target.value })}
                      placeholder="e.g. Infosys, TCS"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Job Title / Designation
                    </label>
                    <input
                      type="text"
                      value={convertData.jobTitle}
                      onChange={(e) => setConvertData({ ...convertData, jobTitle: e.target.value })}
                      placeholder="e.g. Project Manager"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsConvertOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm"
                  >
                    Confirm & Convert Lead
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Log Call */}
        {isCallOpen && leadToActOn && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-emerald-50">
                <div className="flex items-center gap-2">
                  <PhoneCall className="w-5 h-5 text-emerald-600" />
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Log Sales Call</h3>
                    <p className="text-xs text-slate-500">Record discussion notes & schedule next follow-up</p>
                  </div>
                </div>
                <button onClick={() => setIsCallOpen(false)} className="text-slate-400 hover:text-slate-700">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleLogCall} className="p-6 space-y-4">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-slate-800">{leadToActOn.fullName}</p>
                    <p className="text-slate-500">{leadToActOn.phoneNumber}</p>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-700">
                    {leadToActOn.leadCode}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Call Outcome *
                    </label>
                    <select
                      value={callData.outcome}
                      onChange={(e) => setCallData({ ...callData, outcome: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 font-semibold"
                    >
                      <option value="CONNECTED">Connected</option>
                      <option value="INTERESTED">Interested</option>
                      <option value="NOT_ANSWERED">Not Answered</option>
                      <option value="BUSY">Busy</option>
                      <option value="SWITCHED_OFF">Switched Off</option>
                      <option value="CALL_BACK_REQUESTED">Call Back Requested</option>
                      <option value="NOT_INTERESTED">Not Interested</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Call Duration (Seconds)
                    </label>
                    <input
                      type="number"
                      value={callData.durationSeconds}
                      onChange={(e) => setCallData({ ...callData, durationSeconds: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Discussion Notes *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={callData.discussionNotes}
                    onChange={(e) => setCallData({ ...callData, discussionNotes: e.target.value })}
                    placeholder="Candidate requirements, queries answered, course price discussed..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Next Follow-up Date
                    </label>
                    <input
                      type="datetime-local"
                      value={callData.nextFollowUpDate}
                      onChange={(e) => setCallData({ ...callData, nextFollowUpDate: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Next Action
                    </label>
                    <input
                      type="text"
                      value={callData.nextAction}
                      onChange={(e) => setCallData({ ...callData, nextAction: e.target.value })}
                      placeholder="e.g. Send PMP syllabus brochure"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsCallOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm"
                  >
                    Save Call Log
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Slide-over: Lead Details & Activity Timeline */}
        {selectedLead && (
          <div className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs flex justify-end">
            <div className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
              {/* Header */}
              <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-700">
                      {selectedLead.leadCode}
                    </span>
                    <h3 className="text-base font-bold text-slate-900">{selectedLead.fullName}</h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {selectedLead.email} • {selectedLead.phoneNumber}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedLead(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable details */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Status & Quick Info */}
                <div className="grid grid-cols-2 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                  <div>
                    <span className="text-slate-500">Status:</span>
                    {!isMarketingUser ? (
                      <select
                        value={selectedLead.leadStatus}
                        onChange={(e) => handleUpdateLeadStatus(selectedLead.id, e.target.value)}
                        className="mt-1 w-full px-2.5 py-1.5 text-xs font-bold bg-white border border-slate-300 rounded-lg text-slate-800"
                      >
                        <option value="NEW">NEW</option>
                        <option value="CONTACTED">CONTACTED</option>
                        <option value="INTERESTED">INTERESTED</option>
                        <option value="COUNSELLING_SCHEDULED">COUNSELLING SCHEDULED</option>
                        <option value="FOLLOW_UP">FOLLOW UP</option>
                        <option value="NOT_INTERESTED">NOT INTERESTED (Dead)</option>
                        <option value="LOST">LOST (Dead)</option>
                        <option value="CONVERTED">CONVERTED</option>
                      </select>
                    ) : (
                      <p className="font-bold text-slate-800 mt-0.5">{selectedLead.leadStatus}</p>
                    )}
                  </div>
                  <div>
                    <span className="text-slate-500">Course Interested:</span>
                    <p className="font-bold text-slate-800 mt-0.5">{selectedLead.course?.name || "General"}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Assigned Representative:</span>
                    {isAdminUser ? (
                      <select
                        value={selectedLead.assignedSalesRepId || ""}
                        onChange={(e) => handleReassignLead(selectedLead.id, e.target.value)}
                        className="mt-1 w-full px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded-lg text-slate-800"
                      >
                        <option value="">Unassigned</option>
                        {reps.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.designation || r.name} ({r.email})
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="font-bold text-slate-800 mt-0.5">
                        {selectedLead.assignedSalesRep?.name || "Unassigned"}
                        {selectedLead.assignedSalesRep?.email ? ` (${selectedLead.assignedSalesRep.email})` : ""}
                      </p>
                    )}
                  </div>
                  <div>
                    <span className="text-slate-500">Source & Value:</span>
                    <p className="font-bold text-blue-600 mt-0.5">
                      {selectedLead.leadSource} • {formatINR(selectedLead.expectedRevenue)}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Designation:</span>
                    <p className="font-bold text-slate-800 mt-0.5">
                      {selectedLead.designation || "Not specified"}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">LinkedIn URL:</span>
                    {selectedLead.linkedinUrl ? (
                      <a
                        href={
                          selectedLead.linkedinUrl.startsWith("http")
                            ? selectedLead.linkedinUrl
                            : `https://${selectedLead.linkedinUrl}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block font-bold text-blue-600 hover:underline mt-0.5 truncate"
                      >
                        {selectedLead.linkedinUrl}
                      </a>
                    ) : (
                      <p className="font-bold text-slate-800 mt-0.5">Not provided</p>
                    )}
                  </div>
                </div>

                {/* Quick Note Input */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                    Add Note to Lead Timeline
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={quickNote}
                      onChange={(e) => setQuickNote(e.target.value)}
                      placeholder="Type internal note and press Add..."
                      className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                    <button
                      onClick={handleAddQuickNote}
                      className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shrink-0"
                    >
                      Add Note
                    </button>
                  </div>
                </div>

                {/* Timeline */}
                <div>
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-slate-400" />
                    <span>Activity History & Audit Trail</span>
                  </h4>
                  <div className="space-y-3 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-slate-200">
                    {selectedLead.activities?.length > 0 ? (
                      selectedLead.activities.map((act: any) => (
                        <div key={act.id} className="relative pl-8 text-xs">
                          <div className="absolute left-2 top-1 w-3 h-3 rounded-full bg-blue-600 ring-4 ring-white" />
                          <div className="p-3 bg-white rounded-lg border border-slate-200 shadow-2xs">
                            <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                              <span className="font-semibold text-slate-600">{act.activityType}</span>
                              <span>{formatISTDate(act.createdAt)}</span>
                            </div>
                            <p className="text-slate-700">{act.description}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 pl-8">No logged activities yet.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom Quick Action Bar */}
              <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  {(isMarketingUser || isAdminUser) && (
                    <button
                      onClick={() => openResourceEditor(selectedLead)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg border border-amber-200"
                    >
                      <Megaphone className="w-3.5 h-3.5" />
                      <span>Update Resources</span>
                    </button>
                  )}

                  {!isMarketingUser && (
                    <button
                      onClick={() => {
                        setLeadToActOn(selectedLead);
                        setIsCallOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-200"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>Log Call</span>
                    </button>
                  )}

                  {isAdminUser && (
                    <button
                      onClick={() => handleDeleteLead(selectedLead.id, selectedLead.fullName)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg border border-rose-200"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>

                {!isMarketingUser && selectedLead.leadStatus !== "CONVERTED" && (
                  <button
                    onClick={() => {
                      setLeadToActOn(selectedLead);
                      setConvertData({
                        dealTitle: `${selectedLead.fullName} - Course Deal`,
                        dealValue: String(selectedLead.expectedRevenue || 16999),
                        courseId: selectedLead.interestedCourseId || "",
                        stage: "QUALIFIED",
                        companyName: "",
                        jobTitle: "",
                      });
                      setIsConvertOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm"
                  >
                    <GitBranch className="w-3.5 h-3.5" />
                    <span>Convert to Deal</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </CRMShell>
  );
}
