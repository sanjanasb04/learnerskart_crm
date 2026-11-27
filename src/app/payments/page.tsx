"use client";

import React, { useState, useEffect } from "react";
import { CRMShell } from "@/components/CRMShell";
import { formatINR, formatISTDate } from "@/lib/utils";
import {
  CreditCard,
  Plus,
  Download,
  Search,
  CheckCircle2,
  AlertCircle,
  FileText,
  DollarSign,
  TrendingUp,
  Percent,
  X,
  Printer,
  ExternalLink,
} from "lucide-react";

export default function PaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({
    totalCollected: 0,
    totalOutstanding: 0,
    totalTaxCollected: 0,
    totalTransactions: 0,
  });
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<any | null>(null);
  const [razorpayModal, setRazorpayModal] = useState<any | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    learnerId: "",
    totalCourseFee: "16999",
    discountAmount: "0",
    amountPaid: "16999",
    paymentMethod: "RAZORPAY",
    billingName: "",
    billingEmail: "",
    billingPhone: "",
    billingState: "Karnataka",
    billingGstin: "",
  });

  const [learnersList, setLearnersList] = useState<any[]>([]);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/payments");
      const data = await res.json();
      if (res.ok) {
        setPayments(data.payments || []);
        setStats(data.stats || {});
      }

      // Also get learners for payment assignment
      const lRes = await fetch("/api/learners");
      const lData = await lRes.json();
      if (lRes.ok) setLearnersList(lData.learners || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Payment recording failed");

      setIsAddOpen(false);
      setActionSuccess(`Payment & GST Invoice ${data.payment.invoiceNumber} recorded!`);
      setTimeout(() => setActionSuccess(null), 4000);
      fetchPayments();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleGenerateLink = async (p: any) => {
    try {
      const res = await fetch("/api/payments/razorpay-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Number(p.amountPaid),
          customerName: p.billingName,
          customerEmail: p.billingEmail,
          customerPhone: p.billingPhone,
          description: `LearnersKart Certification Fee (${p.invoiceNumber})`,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setRazorpayModal(data);
      }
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
                Payment & GST Invoicing Management
              </h1>
              <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-blue-100 text-blue-700">
                India Compliance (18% GST)
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Track collections, outstanding balances, intra-state (CGST+SGST) vs interstate (IGST) invoices, and Razorpay links
            </p>
          </div>

          <button
            onClick={() => setIsAddOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm shadow-blue-500/25 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Record Payment</span>
          </button>
        </div>

        {/* Financial KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Total Collections
              </p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">
                {formatINR(stats.totalCollected)}
              </h3>
              <p className="text-xs text-emerald-600 mt-1 font-medium">Realized revenue</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Pending Balance
              </p>
              <h3 className="text-2xl font-bold text-amber-600 mt-1">
                {formatINR(stats.totalOutstanding)}
              </h3>
              <p className="text-xs text-slate-500 mt-1">Instalments due</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <CreditCard className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                GST Tax Collected
              </p>
              <h3 className="text-2xl font-bold text-blue-600 mt-1">
                {formatINR(stats.totalTaxCollected)}
              </h3>
              <p className="text-xs text-blue-600 mt-1 font-medium">CGST / SGST / IGST</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <Percent className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Transactions
              </p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">
                {stats.totalTransactions}
              </h3>
              <p className="text-xs text-slate-500 mt-1">Invoices generated</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
              <FileText className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Payments Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Invoice # & Date</th>
                  <th className="py-3.5 px-4">Billed To & GSTIN</th>
                  <th className="py-3.5 px-4">Course</th>
                  <th className="py-3.5 px-4">GST Type & Taxable</th>
                  <th className="py-3.5 px-4">Amount Paid</th>
                  <th className="py-3.5 px-4">Balance</th>
                  <th className="py-3.5 px-4">Payment Status</th>
                  <th className="py-3.5 px-4 text-right">Invoice Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400">
                      <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                      Loading payments...
                    </td>
                  </tr>
                ) : payments.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400">
                      <CreditCard className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                      <p className="font-semibold text-slate-700">No payment records found</p>
                      <p className="text-xs text-slate-400 mt-1">
                        Recorded payments and won deals will appear here.
                      </p>
                    </td>
                  </tr>
                ) : (
                  payments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-blue-600 block">{p.invoiceNumber}</span>
                        <span className="text-[10px] text-slate-400">
                          {formatISTDate(p.paymentDate || p.createdAt)}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{p.billingName}</div>
                        <div className="text-[11px] text-slate-500">
                          {p.billingState} {p.billingGstin && `• GSTIN: ${p.billingGstin}`}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-medium text-slate-800">
                        {p.enrolment?.course?.courseCode || "Certification"}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 mr-1">
                          {p.gstType}
                        </span>
                        <span className="text-slate-600 font-medium">
                          {formatINR(p.taxableAmount)}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-bold text-emerald-600">
                        {formatINR(p.amountPaid)}
                      </td>

                      <td className="py-3.5 px-4 font-semibold text-slate-700">
                        {formatINR(p.balanceRemaining)}
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            p.paymentStatus === "PAID"
                              ? "bg-emerald-100 text-emerald-800"
                              : p.paymentStatus === "PARTIALLY_PAID"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {p.paymentStatus}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleGenerateLink(p)}
                            className="px-2 py-1 text-[11px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded border border-indigo-200 transition-colors"
                            title="Generate Razorpay Payment Link"
                          >
                            Razorpay Link
                          </button>

                          <button
                            onClick={() => setSelectedInvoice(p)}
                            className="px-2 py-1 text-[11px] font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded border border-slate-300 transition-colors"
                          >
                            View Invoice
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

        {/* Modal: View GST Invoice */}
        {selectedInvoice && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-700">
                    TAX INVOICE
                  </span>
                  <h3 className="text-base font-bold text-slate-900 mt-1">
                    {selectedInvoice.invoiceNumber}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => window.print()}
                    className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-200 rounded"
                    title="Print Invoice"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setSelectedInvoice(null)}
                    className="p-1.5 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-5 text-xs text-slate-700">
                <div className="grid grid-cols-2 gap-4 pb-4 border-b border-slate-200">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">LearnersKart Technologies</h4>
                    <p className="text-slate-500 mt-0.5">Bengaluru, Karnataka, India</p>
                    <p className="text-slate-500">GSTIN: 29AABCL1234F1Z8</p>
                    <p className="text-emerald-700 font-medium">WhatsApp / 🇮🇳: +91 98445 91589</p>
                    <p className="text-indigo-700 font-medium">USA Hotline: +1 (617) 271-8477</p>
                    <p className="text-blue-600 font-medium">https://www.learnerskart.com/</p>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 uppercase font-semibold">Billed To</span>
                    <p className="font-bold text-slate-900 text-sm">{selectedInvoice.billingName}</p>
                    <p className="text-slate-500">{selectedInvoice.billingEmail}</p>
                    <p className="text-slate-500">{selectedInvoice.billingState}</p>
                    {selectedInvoice.billingGstin && (
                      <p className="text-blue-600 font-semibold">
                        GSTIN: {selectedInvoice.billingGstin}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between py-1 border-b border-slate-100 font-semibold text-slate-800">
                    <span>Item Description</span>
                    <span>Amount (INR)</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span>
                      Professional Certification Course Fee (
                      {selectedInvoice.enrolment?.course?.name || "Certification Program"})
                    </span>
                    <span>{formatINR(selectedInvoice.taxableAmount)}</span>
                  </div>

                  {selectedInvoice.gstType === "CGST_SGST" ? (
                    <>
                      <div className="flex justify-between py-1 text-slate-500">
                        <span>CGST (9.0%)</span>
                        <span>{formatINR(selectedInvoice.cgstAmount)}</span>
                      </div>
                      <div className="flex justify-between py-1 text-slate-500">
                        <span>SGST (9.0%)</span>
                        <span>{formatINR(selectedInvoice.sgstAmount)}</span>
                      </div>
                    </>
                  ) : (
                    <div className="flex justify-between py-1 text-slate-500">
                      <span>IGST (18.0%)</span>
                      <span>{formatINR(selectedInvoice.igstAmount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between pt-3 border-t-2 border-slate-900 font-bold text-sm text-slate-900">
                    <span>Total Invoice Value</span>
                    <span>{formatINR(selectedInvoice.totalAmountPayable)}</span>
                  </div>

                  <div className="flex justify-between text-emerald-700 font-bold pt-1">
                    <span>Amount Paid</span>
                    <span>{formatINR(selectedInvoice.amountPaid)}</span>
                  </div>
                  {Number(selectedInvoice.balanceRemaining) > 0 && (
                    <div className="flex justify-between text-rose-600 font-bold">
                      <span>Balance Outstanding</span>
                      <span>{formatINR(selectedInvoice.balanceRemaining)}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Razorpay Link Generated */}
        {razorpayModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-indigo-600" />
                  <h3 className="text-base font-bold text-slate-900">Razorpay Payment Link</h3>
                </div>
                <button onClick={() => setRazorpayModal(null)} className="text-slate-400 hover:text-slate-700">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 bg-indigo-50/70 border border-indigo-200 rounded-xl space-y-2 text-xs">
                <p className="font-semibold text-indigo-950">
                  Payment Link for {razorpayModal.customer.customerName}:
                </p>
                <div className="p-2.5 bg-white border border-indigo-200 rounded-lg font-mono text-[11px] text-indigo-700 break-all select-all">
                  {razorpayModal.paymentLinkUrl}
                </div>
                <p className="text-[11px] text-slate-500">
                  Amount: <strong className="text-slate-800">{formatINR(razorpayModal.amountInRupees)}</strong> • Gateway Mode: {razorpayModal.gateway}
                </p>
              </div>

              <button
                onClick={() => setRazorpayModal(null)}
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg shadow-sm"
              >
                Done
              </button>
            </div>
          </div>
        )}

        {/* Modal: Record Payment */}
        {isAddOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-blue-600" />
                  <h3 className="text-base font-bold text-slate-900">Record Fee Collection</h3>
                </div>
                <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-slate-700">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreate} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Select Enrolled Learner *
                  </label>
                  <select
                    required
                    value={formData.learnerId}
                    onChange={(e) => {
                      const l = learnersList.find((x) => x.id === e.target.value);
                      setFormData({
                        ...formData,
                        learnerId: e.target.value,
                        billingName: l?.fullName || "",
                        billingEmail: l?.email || "",
                        billingPhone: l?.phoneNumber || "",
                        billingState: l?.state || "Karnataka",
                      });
                    }}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-semibold"
                  >
                    <option value="">Select Candidate...</option>
                    {learnersList.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.learnerCode} - {l.fullName} ({l.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Total Course Fee (INR) *
                    </label>
                    <input
                      type="number"
                      required
                      value={formData.totalCourseFee}
                      onChange={(e) => setFormData({ ...formData, totalCourseFee: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Amount Paid (INR) *
                    </label>
                    <input
                      type="number"
                      required
                      value={formData.amountPaid}
                      onChange={(e) => setFormData({ ...formData, amountPaid: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-bold text-emerald-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Billing State (For GST) *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.billingState}
                      onChange={(e) => setFormData({ ...formData, billingState: e.target.value })}
                      placeholder="Karnataka (CGST+SGST) or other (IGST)"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Corporate GSTIN (Optional)
                    </label>
                    <input
                      type="text"
                      value={formData.billingGstin}
                      onChange={(e) => setFormData({ ...formData, billingGstin: e.target.value })}
                      placeholder="e.g. 29ABCDE1234F1Z5"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 uppercase"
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
                    Generate Invoice & Record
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
