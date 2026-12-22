"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  CreditCard,
  Download,
  FileText,
  Flame,
  History,
  Image as ImageIcon,
  KeyRound,
  LogOut,
  MessageSquare,
  Package,
  Plus,
  RefreshCw,
  Repeat,
  Send,
  ShieldCheck,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { AGENCY } from "@/data/agency";

const API_BASE = (
  process.env.NEXT_PUBLIC_GASONE_API_URL || "https://api-uat.gasone360.nistta.com"
).replace(/\/+$/, "");

const TOKEN_STORAGE_KEY = "tigas_customer_portal_token";

interface CustomerProfile {
  id: string;
  codename: string;
  legalName: string;
  phone: string;
  email: string;
  gstin: string;
  address: string;
  segment: string;
  agencyName: string;
  primaryColor?: string;
}

interface CatalogItem {
  skuId: string;
  code?: string;
  name: string;
  lpgWeightKg?: number;
  hsnCode: string;
  gstRate: number;
  basePrice: number;
  customerUnitPrice: number;
  pricingSource: string;
  isReturnable: boolean;
}

interface ActiveDelivery {
  id: string;
  doNumber: string;
  orderNumber: string;
  status: string;
  tripNumber?: string;
  tripStatus?: string;
  vehicleRegNo?: string;
  driverName?: string;
  deliveryOtp?: string;
  scheduledDate?: string;
  items: Array<{ skuId: string; skuName: string; qty: number; deliveredQty: number; emptyCollectedQty: number }>;
}

interface SalesOrderItem {
  skuId: string;
  skuName: string;
  qty: number;
  unitPrice: number;
  lineAmount: number;
}

interface SalesOrder {
  id: string;
  orderNumber: string;
  orderDate: string;
  requestedDeliveryDate?: string;
  orderStatus: string;
  deliveryStatus?: string;
  invoiceStatus?: string;
  paymentStatus?: string;
  totalCylinders: number;
  totalBeforeTax: number;
  customerPoNumber?: string;
  items: SalesOrderItem[];
}

interface CustomerPO {
  id: string;
  poNumber: string;
  poDate: string;
  expiryDate?: string;
  status: string;
  totalPoValue: number;
  utilizedValue: number;
  remainingValue: number;
  items: Array<{
    skuId: string;
    skuName: string;
    orderedQty: number;
    deliveredQty: number;
    remainingQty: number;
    agreedUnitPrice: number;
  }>;
}

interface PortalInvoice {
  id: string;
  invoiceNumber: string;
  invoiceDate: string;
  orderNumber?: string;
  doNumber?: string;
  subtotal: number;
  gstAmount: number;
  totalAmount: number;
  paidAmount: number;
  balanceDue: number;
  paymentStatus: string;
  hasPodPhoto?: boolean;
  podPhotoDataUrl?: string;
  signedInvoiceAckPhotoDataUrl?: string;
  items: Array<{ skuId: string; skuName: string; qty: number; unitPrice: number; lineAmount: number }>;
}

interface FinancialLedgerEntry {
  id: string;
  date: string;
  entryType: string;
  reference: string;
  description: string;
  debit: number;
  credit: number;
  runningBalance: number;
}

interface CylinderLedgerEntry {
  id: string;
  date: string;
  doNumber: string;
  orderNumber: string;
  skuSummary: string;
  filledDelivered: number;
  emptyReturned: number;
  netDelta: number;
  runningHeldBalance: number;
}

interface PortalComm {
  id: string;
  createdAt: string;
  eventType: string;
  direction?: string;
  subject?: string;
  message: string;
  referenceNumber?: string;
  loggedByName?: string;
}

interface OverviewPayload {
  customer: CustomerProfile;
  kpis: {
    openingDue: number;
    totalBilled: number;
    totalPaid: number;
    outstandingBalance: number;
    cylindersHeld: number;
    unpaidInvoicesCount: number;
    activeOrdersCount: number;
    totalOrdersCount: number;
  };
  activeDeliveries: ActiveDelivery[];
  lastOrder: SalesOrder | null;
  catalog: CatalogItem[];
}

type PortalTab = "overview" | "orders" | "invoices" | "ledger" | "messages";

function formatINR(value: number): string {
  return `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

function statusBadgeClass(status: string): string {
  const s = String(status || "").toUpperCase();
  if (["PAID", "DELIVERED", "CLOSED", "APPROVED", "ACTIVE", "CONFIRMED"].includes(s)) {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (["DISPATCHED", "OUT_FOR_DELIVERY", "IN_TRANSIT", "PARTIAL", "SCHEDULED"].includes(s)) {
    return "bg-sky-50 text-sky-700 border-sky-200";
  }
  if (["UNPAID", "CANCELLED", "FAILED", "REJECTED"].includes(s)) {
    return "bg-rose-50 text-rose-700 border-rose-200";
  }
  return "bg-amber-50 text-amber-800 border-amber-200";
}

function istToday(): string {
  return new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function CustomerPortalApp() {
  const [token, setToken] = useState<string | null>(null);
  const [booting, setBooting] = useState(true);
  const [activeTab, setActiveTab] = useState<PortalTab>("overview");

  // Auth state
  const [identifier, setIdentifier] = useState("");
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [otpCustomerName, setOtpCustomerName] = useState("");
  const [otpMaskedInfo, setOtpMaskedInfo] = useState("");
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Portal Data state
  const [overview, setOverview] = useState<OverviewPayload | null>(null);
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);
  const [customerPOs, setCustomerPOs] = useState<CustomerPO[]>([]);
  const [invoices, setInvoices] = useState<PortalInvoice[]>([]);
  const [financialEntries, setFinancialEntries] = useState<FinancialLedgerEntry[]>([]);
  const [cylinderEntries, setCylinderEntries] = useState<CylinderLedgerEntry[]>([]);
  const [communications, setCommunications] = useState<PortalComm[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  // New Order / PO Form state
  const [orderMode, setOrderMode] = useState<"REFILL_ORDER" | "CUSTOMER_PO">("REFILL_ORDER");
  const [orderLines, setOrderLines] = useState<Array<{ skuId: string; qty: number }>>([]);
  const [requestedDeliveryDate, setRequestedDeliveryDate] = useState("");
  const [orderPriority, setOrderPriority] = useState<"NORMAL" | "HIGH" | "URGENT">("NORMAL");
  const [customerPoNumber, setCustomerPoNumber] = useState("");
  const [orderNotes, setOrderNotes] = useState("");
  const [submittingOrder, setSubmittingOrder] = useState(false);

  // Payment Report Modal state
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [payInvoiceNumber, setPayInvoiceNumber] = useState("");
  const [payAmount, setPayAmount] = useState("");
  const [payMode, setPayMode] = useState<"UPI" | "NEFT" | "RTGS" | "IMPS" | "CHEQUE">("UPI");
  const [payUtr, setPayUtr] = useState("");
  const [payNotes, setPayNotes] = useState("");
  const [submittingPay, setSubmittingPay] = useState(false);

  // Evidence Photo Lightbox state
  const [previewPhoto, setPreviewPhoto] = useState<{ title: string; url: string } | null>(null);

  // Ledger sub-tab
  const [ledgerView, setLedgerView] = useState<"financial" | "cylinders">("financial");

  // Support / Message Form state
  const [msgCategory, setMsgCategory] = useState<"GENERAL_NOTE" | "BILLING_DISPUTE" | "COMPLAINT">("GENERAL_NOTE");
  const [msgSubject, setMsgSubject] = useState("");
  const [msgReference, setMsgReference] = useState("");
  const [msgBody, setMsgBody] = useState("");
  const [submittingMsg, setSubmittingMsg] = useState(false);

  const showToast = useCallback((kind: "success" | "error", text: string) => {
    setToast({ kind, text });
    setTimeout(() => setToast(null), 5000);
  }, []);

  const apiFetch = useCallback(
    async <T,>(path: string, init?: RequestInit, overrideToken?: string): Promise<T> => {
      const authTok = overrideToken ?? token;
      const res = await fetch(`${API_BASE}/api/v1/customer-portal${path}`, {
        ...init,
        headers: {
          "Content-Type": "application/json",
          ...(authTok ? { Authorization: `Bearer ${authTok}` } : {}),
          ...(init?.headers || {}),
        },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 401 && authTok) {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          setToken(null);
          setOverview(null);
        }
        throw new Error(data?.error || `Request failed (${res.status})`);
      }
      return data as T;
    },
    [token],
  );

  const loadAllPortalData = useCallback(
    async (authToken: string) => {
      setLoadingData(true);
      try {
        const [ov, ord, inv, led, comm] = await Promise.all([
          apiFetch<OverviewPayload>("/overview", undefined, authToken),
          apiFetch<{ salesOrders: SalesOrder[]; customerPOs: CustomerPO[] }>("/orders", undefined, authToken),
          apiFetch<{ invoices: PortalInvoice[] }>("/invoices", undefined, authToken),
          apiFetch<{
            financialEntries: FinancialLedgerEntry[];
            cylinderEntries: CylinderLedgerEntry[];
          }>("/ledger", undefined, authToken),
          apiFetch<{ communications: PortalComm[] }>("/communications", undefined, authToken),
        ]);
        setOverview(ov);
        setSalesOrders(ord.salesOrders || []);
        setCustomerPOs(ord.customerPOs || []);
        setInvoices(inv.invoices || []);
        setFinancialEntries(led.financialEntries || []);
        setCylinderEntries(led.cylinderEntries || []);
        setCommunications(comm.communications || []);
        if (ov.catalog.length > 0) {
          setOrderLines((prev) =>
            prev.length > 0 ? prev : [{ skuId: ov.catalog[0].skuId, qty: 5 }],
          );
        }
      } catch (err) {
        showToast("error", err instanceof Error ? err.message : "Failed to load portal data");
      } finally {
        setLoadingData(false);
      }
    },
    [apiFetch, showToast],
  );

  useEffect(() => {
    setRequestedDeliveryDate((prev) => prev || istToday());
    const saved = typeof window !== "undefined" ? localStorage.getItem(TOKEN_STORAGE_KEY) : null;
    if (saved) {
      setToken(saved);
      void loadAllPortalData(saved).finally(() => setBooting(false));
    } else {
      setBooting(false);
    }
  }, [loadAllPortalData]);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!identifier.trim()) {
      setAuthError("Please enter your registered Mobile Number, Email, or Customer Code.");
      return;
    }
    setAuthLoading(true);
    try {
      const data = await apiFetch<{
        challengeId: string;
        customerName: string;
        maskedPhone?: string;
        maskedEmail?: string;
        devOtpHint?: string;
      }>("/auth/request-otp", {
        method: "POST",
        body: JSON.stringify({ identifier: identifier.trim() }),
      });
      setChallengeId(data.challengeId);
      setOtpCustomerName(data.customerName);
      setOtpMaskedInfo([data.maskedPhone, data.maskedEmail].filter(Boolean).join(" • "));
      setDevOtpHint(data.devOtpHint || null);
      if (data.devOtpHint) setOtpCode(data.devOtpHint);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Could not send OTP");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!challengeId || !otpCode.trim()) {
      setAuthError("Enter the 6-digit OTP.");
      return;
    }
    setAuthLoading(true);
    try {
      const data = await apiFetch<{ accessToken: string }>("/auth/verify-otp", {
        method: "POST",
        body: JSON.stringify({ challengeId, otp: otpCode.trim() }),
      });
      localStorage.setItem(TOKEN_STORAGE_KEY, data.accessToken);
      setToken(data.accessToken);
      setChallengeId(null);
      setOtpCode("");
      setDevOtpHint(null);
      await loadAllPortalData(data.accessToken);
      showToast("success", "Welcome back! Your account data is up to date.");
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Invalid OTP");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setOverview(null);
    setSalesOrders([]);
    setCustomerPOs([]);
    setInvoices([]);
    setFinancialEntries([]);
    setCylinderEntries([]);
    setCommunications([]);
    setActiveTab("overview");
  };

  const orderEstimatedTotal = useMemo(() => {
    if (!overview) return 0;
    return orderLines.reduce((sum, line) => {
      const cat = overview.catalog.find((c) => c.skuId === line.skuId);
      return sum + (cat?.customerUnitPrice || 0) * Math.max(0, Number(line.qty || 0));
    }, 0);
  }, [orderLines, overview]);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const valid = orderLines.filter((l) => l.skuId && Number(l.qty) > 0);
    if (valid.length === 0) {
      showToast("error", "Please select at least one cylinder product.");
      return;
    }
    setSubmittingOrder(true);
    try {
      const res = await apiFetch<{
        mode: string;
        salesOrder?: SalesOrder;
        customerPO?: CustomerPO;
      }>("/orders", {
        method: "POST",
        body: JSON.stringify({
          mode: orderMode,
          items: valid,
          requestedDeliveryDate,
          priority: orderPriority,
          customerPoNumber: customerPoNumber.trim() || undefined,
          notes: orderNotes.trim() || undefined,
        }),
      });
      const refNum =
        res.mode === "CUSTOMER_PO" ? res.customerPO?.poNumber : res.salesOrder?.orderNumber;
      showToast(
        "success",
        `${res.mode === "CUSTOMER_PO" ? "Purchase Order" : "Refill Order"} ${refNum || ""} submitted successfully!`,
      );
      setCustomerPoNumber("");
      setOrderNotes("");
      await loadAllPortalData(token);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to submit order");
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handleRepeatLastOrder = () => {
    if (!overview?.lastOrder?.items?.length) return;
    setOrderMode("REFILL_ORDER");
    setOrderLines(
      overview.lastOrder.items.map((it) => ({
        skuId: it.skuId,
        qty: Math.max(1, Number(it.qty || 1)),
      })),
    );
    setRequestedDeliveryDate(istToday());
    setActiveTab("orders");
    showToast("success", `Pre-filled items from ${overview.lastOrder.orderNumber}. Review & submit!`);
  };

  const handleReportPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSubmittingPay(true);
    try {
      await apiFetch("/payments/report", {
        method: "POST",
        body: JSON.stringify({
          amount: Number(payAmount),
          paymentMode: payMode,
          utrReference: payUtr.trim(),
          invoiceNumber: payInvoiceNumber.trim() || undefined,
          notes: payNotes.trim() || undefined,
        }),
      });
      showToast("success", "Payment UTR submitted! Agency Accounts will reconcile shortly.");
      setPayModalOpen(false);
      setPayAmount("");
      setPayUtr("");
      setPayInvoiceNumber("");
      setPayNotes("");
      await loadAllPortalData(token);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Could not submit payment");
    } finally {
      setSubmittingPay(false);
    }
  };

  const handleSendSupportMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSubmittingMsg(true);
    try {
      await apiFetch("/communications", {
        method: "POST",
        body: JSON.stringify({
          category: msgCategory,
          subject: msgSubject.trim(),
          referenceNumber: msgReference.trim() || undefined,
          message: msgBody.trim(),
        }),
      });
      showToast("success", "Message sent to Agency Support Desk.");
      setMsgSubject("");
      setMsgReference("");
      setMsgBody("");
      await loadAllPortalData(token);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Could not send message");
    } finally {
      setSubmittingMsg(false);
    }
  };

  if (booting) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-4xl items-center justify-center px-4">
        <div className="flex items-center gap-3 text-slate-600">
          <RefreshCw className="h-5 w-5 animate-spin text-[var(--iocl-navy)]" />
          <span className="font-medium">Loading Customer Portal...</span>
        </div>
      </div>
    );
  }

  // =========================================================================
  // LOGGED-OUT VIEW: SECURE OTP LOGIN
  // =========================================================================
  if (!token || !overview) {
    return (
      <section className="bg-gradient-to-b from-slate-50 via-white to-slate-100 py-12 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            {/* Left Value Prop */}
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[var(--iocl-orange-dark)]">
                <ShieldCheck className="h-4 w-4" />
                <span>B2B &amp; Commercial Customer Self-Service</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--iocl-navy)] leading-tight">
                Manage LPG Orders, GST Invoices &amp; Ledger in One Place
              </h1>
              <p className="text-slate-600 text-base leading-relaxed">
                Dedicated customer portal for <strong>{AGENCY.shortName}</strong> commercial &amp;
                industrial accounts. Sign in securely with your registered mobile number, email, or
                customer code.
              </p>
              <div className="grid sm:grid-cols-2 gap-3 pt-2">
                {[
                  { icon: Flame, title: "1-Tap Refill & PO", desc: "Live contract pricing & instant order tracking" },
                  { icon: FileText, title: "GST Tax Invoices", desc: "Download official Tally-ready PDFs & POD photos" },
                  { icon: History, title: "Khata & Cylinder Stock", desc: "Real-time balance due & empty cylinder returns" },
                  { icon: CreditCard, title: "Report UPI / NEFT", desc: "Submit payment UTRs & raise support tickets" },
                ].map((f) => (
                  <div key={f.title} className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
                    <div className="flex items-center gap-2 text-sm font-bold text-[var(--iocl-navy)]">
                      <f.icon className="h-4 w-4 text-[var(--iocl-orange)]" />
                      <span>{f.title}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{f.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Login Card */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xl shadow-slate-900/5">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--iocl-navy)] text-white">
                    <KeyRound className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-extrabold text-[var(--iocl-navy)]">Customer Sign In</h2>
                    <p className="text-xs text-slate-500">Passwordless OTP verification • Strict account isolation</p>
                  </div>
                </div>

                {authError && (
                  <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    <span>{authError}</span>
                  </div>
                )}

                {!challengeId ? (
                  <form onSubmit={handleRequestOtp} className="space-y-4">
                    <div>
                      <label htmlFor="cp-identifier" className="block text-sm font-semibold text-slate-700 mb-1.5">
                        Registered Mobile, Email, Customer Code, or Company Name
                      </label>
                      <input
                        id="cp-identifier"
                        type="text"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder="e.g. 9848012345 or Indane-HYD-KTD-01"
                        className="form-control"
                        autoComplete="username"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={authLoading}
                      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--iocl-navy)] px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-[var(--iocl-navy-dark)] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      {authLoading ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          <span>Sending OTP...</span>
                        </>
                      ) : (
                        <>
                          <span>Send Login OTP</span>
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="space-y-4">
                    <div className="rounded-xl border border-sky-200 bg-sky-50 p-3.5 text-sm">
                      <p className="font-bold text-[var(--iocl-navy)]">{otpCustomerName}</p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        OTP generated{otpMaskedInfo ? ` for ${otpMaskedInfo}` : ""}. Valid for 10 minutes.
                      </p>
                      {devOtpHint && (
                        <div className="mt-2 inline-flex items-center gap-2 rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900">
                          <span>UAT / Sandbox OTP:</span>
                          <span className="font-mono text-sm tracking-widest">{devOtpHint}</span>
                        </div>
                      )}
                    </div>
                    <div>
                      <label htmlFor="cp-otp" className="block text-sm font-semibold text-slate-700 mb-1.5">
                        Enter 6-Digit OTP
                      </label>
                      <input
                        id="cp-otp"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                        placeholder="6-digit OTP"
                        className="form-control font-mono text-center text-lg tracking-[0.35em]"
                        required
                      />
                    </div>
                    <div className="flex gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setChallengeId(null);
                          setOtpCode("");
                          setDevOtpHint(null);
                          setAuthError(null);
                        }}
                        className="min-h-12 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        disabled={authLoading}
                        className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--iocl-orange)] px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-[var(--iocl-orange-dark)] disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        {authLoading ? "Verifying..." : "Verify & Enter Portal"}
                      </button>
                    </div>
                  </form>
                )}

                <p className="mt-5 text-center text-xs text-slate-500">
                  Need portal access? Call our dispatch desk at{" "}
                  <a href={AGENCY.phoneHref} className="font-semibold text-[var(--iocl-navy)] underline">
                    {AGENCY.phone}
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // LOGGED-IN VIEW: FULL CUSTOMER SELF-SERVICE DASHBOARD
  // =========================================================================
  const { customer, kpis, activeDeliveries, lastOrder, catalog } = overview;

  return (
    <div className="min-h-[75vh] bg-slate-50 pb-16">
      {/* Floating Toast */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex max-w-md items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-semibold shadow-xl ${
            toast.kind === "success"
              ? "border-emerald-200 bg-emerald-600 text-white"
              : "border-rose-200 bg-rose-600 text-white"
          }`}
        >
          {toast.kind === "success" ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
          <span>{toast.text}</span>
          <button type="button" onClick={() => setToast(null)} className="ml-2 opacity-80 hover:opacity-100">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Customer Identity Header */}
      <div className="bg-[var(--iocl-navy)] text-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                  <Building2 className="h-3.5 w-3.5" />
                  {customer.agencyName}
                </span>
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-200">
                  {customer.segment}
                </span>
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight">{customer.legalName}</h1>
              <p className="text-xs text-slate-300 flex flex-wrap gap-x-4 gap-y-1">
                <span>
                  Code: <strong className="font-mono text-white">{customer.codename}</strong>
                </span>
                {customer.gstin && (
                  <span>
                    GSTIN: <strong className="font-mono text-amber-200">{customer.gstin}</strong>
                  </span>
                )}
                {customer.phone && <span>Phone: {customer.phone}</span>}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => token && loadAllPortalData(token)}
                disabled={loadingData}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20 transition-colors cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("orders")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--iocl-orange)] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[var(--iocl-orange-dark)] transition-colors cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>New Order / PO</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-rose-600/80 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-600 transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          {/* Portal Navigation Tabs */}
          <div className="mt-6 flex gap-1.5 overflow-x-auto pb-1">
            {(
              [
                { id: "overview", label: "Overview", icon: Flame },
                { id: "orders", label: `Orders & POs (${salesOrders.length + customerPOs.length})`, icon: Package },
                { id: "invoices", label: `Invoices (${invoices.length})`, icon: FileText },
                { id: "ledger", label: "Ledger & Cylinders", icon: History },
                { id: "messages", label: `Support (${communications.length})`, icon: MessageSquare },
              ] as const
            ).map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-t-xl px-4 py-2.5 text-sm font-bold transition-colors cursor-pointer ${
                    active
                      ? "bg-slate-50 text-[var(--iocl-navy)]"
                      : "text-slate-200 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <t.icon className="h-4 w-4" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Tab Content */}
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 space-y-6">
        {/* ================= TAB 1: OVERVIEW ================= */}
        {activeTab === "overview" && (
          <>
            {/* KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Outstanding Balance</p>
                <p className={`mt-1.5 text-2xl font-extrabold ${kpis.outstandingBalance > 0 ? "text-rose-600" : "text-emerald-600"}`}>
                  {formatINR(kpis.outstandingBalance)}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {kpis.unpaidInvoicesCount} unpaid invoice{kpis.unpaidInvoicesCount === 1 ? "" : "s"}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Cylinders Held (Net)</p>
                <p className="mt-1.5 text-2xl font-extrabold text-[var(--iocl-navy)]">{kpis.cylindersHeld}</p>
                <p className="mt-1 text-xs text-slate-500">Returnable empties with your site</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Active Orders</p>
                <p className="mt-1.5 text-2xl font-extrabold text-[var(--iocl-orange-dark)]">{kpis.activeOrdersCount}</p>
                <p className="mt-1 text-xs text-slate-500">{kpis.totalOrdersCount} total orders placed</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Paid (YTD)</p>
                <p className="mt-1.5 text-2xl font-extrabold text-emerald-700">{formatINR(kpis.totalPaid)}</p>
                <p className="mt-1 text-xs text-slate-500">Total billed: {formatINR(kpis.totalBilled)}</p>
              </div>
            </div>

            {/* Quick Actions + Active Deliveries */}
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7 space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <h2 className="flex items-center gap-2 text-base font-extrabold text-[var(--iocl-navy)]">
                      <Truck className="h-5 w-5 text-[var(--iocl-orange)]" />
                      <span>Live Active Deliveries ({activeDeliveries.length})</span>
                    </h2>
                  </div>
                  {activeDeliveries.length === 0 ? (
                    <p className="text-sm text-slate-500 py-4">
                      No deliveries currently in transit. Place a quick refill order anytime!
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {activeDeliveries.map((d) => (
                        <div key={d.id} className="rounded-xl border border-sky-200 bg-sky-50/50 p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="font-mono text-sm font-extrabold text-[var(--iocl-navy)]">{d.doNumber}</span>
                              <span className="ml-2 text-xs text-slate-500">Order {d.orderNumber}</span>
                            </div>
                            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${statusBadgeClass(d.status)}`}>
                              {d.status}
                            </span>
                          </div>
                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-700">
                            {d.driverName && <span>Driver: <strong>{d.driverName}</strong></span>}
                            {d.vehicleRegNo && <span>Vehicle: <strong className="font-mono">{d.vehicleRegNo}</strong></span>}
                            {d.scheduledDate && <span>Scheduled: <strong>{d.scheduledDate}</strong></span>}
                          </div>
                          {d.deliveryOtp && (
                            <div className="mt-2.5 inline-flex items-center gap-2 rounded-lg bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                              <span>Delivery OTP (share with driver):</span>
                              <span className="font-mono text-sm tracking-widest">{d.deliveryOtp}</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 1-Tap Repeat Last Order */}
                {lastOrder && (
                  <div className="rounded-2xl border border-orange-200 bg-gradient-to-r from-orange-50 to-amber-50 p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-[var(--iocl-orange-dark)]">
                          1-Tap Reorder
                        </p>
                        <h3 className="text-base font-extrabold text-[var(--iocl-navy)]">
                          Repeat {lastOrder.orderNumber} ({lastOrder.totalCylinders} cylinders)
                        </h3>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {lastOrder.items.map((i) => `${i.skuName} × ${i.qty}`).join(", ")} • {formatINR(lastOrder.totalBeforeTax)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleRepeatLastOrder}
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--iocl-orange)] px-4 py-2.5 text-sm font-bold text-white hover:bg-[var(--iocl-orange-dark)] cursor-pointer"
                      >
                        <Repeat className="h-4 w-4" />
                        <span>Repeat Order</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Contract Price Catalog */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                  <h2 className="text-base font-extrabold text-[var(--iocl-navy)] mb-1">
                    Your Contract Rate Card
                  </h2>
                  <p className="text-xs text-slate-500 mb-4">
                    Live negotiated rates applied automatically when you raise an order or PO.
                  </p>
                  {catalog.length === 0 ? (
                    <p className="text-sm text-slate-500">No active LPG products configured yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {catalog.map((c) => {
                        const discounted = c.customerUnitPrice < c.basePrice;
                        return (
                          <div key={c.skuId} className="flex items-center justify-between gap-3 py-3">
                            <div>
                              <p className="text-sm font-bold text-slate-900">{c.name}</p>
                              <p className="text-xs text-slate-500">
                                HSN {c.hsnCode} • GST {c.gstRate}%
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-extrabold text-[var(--iocl-navy)]">
                                {formatINR(c.customerUnitPrice)}
                              </p>
                              {discounted && (
                                <p className="text-[11px] text-emerald-700 font-semibold">
                                  <span className="line-through text-slate-400 mr-1">{formatINR(c.basePrice)}</span>
                                  Contract Rate
                                </p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {/* ================= TAB 2: ORDERS & POs ================= */}
        {activeTab === "orders" && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Raise New Order / PO Form */}
            <div className="lg:col-span-5">
              <form
                onSubmit={handleSubmitOrder}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4"
              >
                <div>
                  <h2 className="text-lg font-extrabold text-[var(--iocl-navy)]">Raise New Request</h2>
                  <p className="text-xs text-slate-500">Order directly into {customer.agencyName}&apos;s dispatch queue.</p>
                </div>

                {/* Mode Switch */}
                <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setOrderMode("REFILL_ORDER")}
                    className={`rounded-lg py-2 text-xs font-bold transition-colors cursor-pointer ${
                      orderMode === "REFILL_ORDER"
                        ? "bg-white text-[var(--iocl-navy)] shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Refill Sales Order
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderMode("CUSTOMER_PO")}
                    className={`rounded-lg py-2 text-xs font-bold transition-colors cursor-pointer ${
                      orderMode === "CUSTOMER_PO"
                        ? "bg-white text-[var(--iocl-navy)] shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Purchase Order (PO)
                  </button>
                </div>

                {/* Product Lines */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Products &amp; Quantity
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        catalog[0] && setOrderLines((prev) => [...prev, { skuId: catalog[0].skuId, qty: 1 }])
                      }
                      className="inline-flex items-center gap-1 text-xs font-bold text-[var(--iocl-orange-dark)] hover:underline cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Product
                    </button>
                  </div>

                  {orderLines.map((line, idx) => {
                    const cat = catalog.find((c) => c.skuId === line.skuId);
                    return (
                      <div key={idx} className="flex items-center gap-2">
                        <select
                          value={line.skuId}
                          onChange={(e) =>
                            setOrderLines((prev) =>
                              prev.map((p, i) => (i === idx ? { ...p, skuId: e.target.value } : p)),
                            )
                          }
                          className="min-h-11 flex-1 rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-medium text-slate-900"
                        >
                          {catalog.map((c) => (
                            <option key={c.skuId} value={c.skuId}>
                              {c.name} ({formatINR(c.customerUnitPrice)})
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          min={1}
                          max={999}
                          value={line.qty}
                          onChange={(e) =>
                            setOrderLines((prev) =>
                              prev.map((p, i) => (i === idx ? { ...p, qty: Math.max(1, Number(e.target.value)) } : p)),
                            )
                          }
                          className="min-h-11 w-20 rounded-lg border border-slate-300 px-2.5 text-center text-sm font-bold"
                          aria-label="Quantity"
                        />
                        {orderLines.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setOrderLines((prev) => prev.filter((_, i) => i !== idx))}
                            className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                            aria-label="Remove product line"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                        <span className="hidden sm:inline w-20 text-right text-xs font-bold text-slate-700">
                          {formatINR((cat?.customerUnitPrice || 0) * line.qty)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      {orderMode === "CUSTOMER_PO" ? "PO Valid Until" : "Delivery Date"}
                    </label>
                    <input
                      type="date"
                      value={requestedDeliveryDate}
                      onChange={(e) => setRequestedDeliveryDate(e.target.value)}
                      className="min-h-11 w-full rounded-lg border border-slate-300 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Priority</label>
                    <select
                      value={orderPriority}
                      onChange={(e) => setOrderPriority(e.target.value as "NORMAL" | "HIGH" | "URGENT")}
                      className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    >
                      <option value="NORMAL">Normal</option>
                      <option value="HIGH">High</option>
                      <option value="URGENT">Urgent</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Your Internal PO Number (Optional)
                  </label>
                  <input
                    type="text"
                    value={customerPoNumber}
                    onChange={(e) => setCustomerPoNumber(e.target.value)}
                    placeholder="e.g. PO/2026/0142"
                    className="min-h-11 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Delivery Notes</label>
                  <textarea
                    rows={2}
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    placeholder="Gate timings, contact person, empty cylinders ready..."
                    className="w-full rounded-lg border border-slate-300 p-2.5 text-sm"
                  />
                </div>

                <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 border border-slate-200">
                  <span className="text-xs font-bold uppercase text-slate-600">Estimated Total (Excl. GST)</span>
                  <span className="text-lg font-extrabold text-[var(--iocl-navy)]">
                    {formatINR(orderEstimatedTotal)}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={submittingOrder}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--iocl-orange)] px-5 py-3 text-sm font-bold text-white hover:bg-[var(--iocl-orange-dark)] disabled:opacity-60 cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  <span>
                    {submittingOrder
                      ? "Submitting..."
                      : orderMode === "CUSTOMER_PO"
                        ? "Submit Purchase Order (PO)"
                        : "Place Refill Order"}
                  </span>
                </button>
              </form>
            </div>

            {/* Order & PO History */}
            <div className="lg:col-span-7 space-y-5">
              {/* Sales Orders */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                <h2 className="text-base font-extrabold text-[var(--iocl-navy)] mb-3">
                  Refill / Sales Orders History ({salesOrders.length})
                </h2>
                {salesOrders.length === 0 ? (
                  <p className="text-sm text-slate-500">No sales orders yet.</p>
                ) : (
                  <div className="space-y-3">
                    {salesOrders.map((so) => (
                      <div key={so.id} className="rounded-xl border border-slate-200 p-3.5 hover:border-slate-300">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-mono text-sm font-extrabold text-[var(--iocl-navy)]">
                              {so.orderNumber}
                            </span>
                            <span className="ml-2 text-xs text-slate-500">{so.orderDate}</span>
                            {so.customerPoNumber && (
                              <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-mono text-slate-600">
                                PO: {so.customerPoNumber}
                              </span>
                            )}
                          </div>
                          <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusBadgeClass(so.orderStatus)}`}>
                            {so.orderStatus}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs text-slate-700">
                          {so.items.map((i) => `${i.skuName} × ${i.qty}`).join(" • ")}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                          <span>Total Cylinders: <strong>{so.totalCylinders}</strong></span>
                          <span className="font-bold text-slate-900">{formatINR(so.totalBeforeTax)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Customer POs */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                <h2 className="text-base font-extrabold text-[var(--iocl-navy)] mb-3">
                  Purchase Orders (PO) History ({customerPOs.length})
                </h2>
                {customerPOs.length === 0 ? (
                  <p className="text-sm text-slate-500">No Purchase Orders raised yet.</p>
                ) : (
                  <div className="space-y-3">
                    {customerPOs.map((po) => (
                      <div key={po.id} className="rounded-xl border border-slate-200 p-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-mono text-sm font-extrabold text-[var(--iocl-navy)]">
                              {po.poNumber}
                            </span>
                            <span className="ml-2 text-xs text-slate-500">
                              {po.poDate} {po.expiryDate ? `→ ${po.expiryDate}` : ""}
                            </span>
                          </div>
                          <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusBadgeClass(po.status)}`}>
                            {po.status}
                          </span>
                        </div>
                        <div className="mt-2 space-y-1">
                          {po.items.map((it, i) => (
                            <div key={i} className="flex justify-between text-xs text-slate-700">
                              <span>{it.skuName}</span>
                              <span>
                                Ordered: <strong>{it.orderedQty}</strong> | Delivered: <strong>{it.deliveredQty}</strong> | Rem:{" "}
                                <strong className="text-[var(--iocl-orange-dark)]">{it.remainingQty}</strong>
                              </span>
                            </div>
                          ))}
                        </div>
                        <div className="mt-2 flex justify-between border-t border-slate-100 pt-2 text-xs">
                          <span className="text-slate-500">PO Value: <strong>{formatINR(po.totalPoValue)}</strong></span>
                          <span className="text-emerald-700 font-bold">Remaining: {formatINR(po.remainingValue)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 3: INVOICES & PAYMENTS ================= */}
        {activeTab === "invoices" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-[var(--iocl-navy)]">GST Tax Invoices &amp; PODs</h2>
                <p className="text-xs text-slate-500">
                  Download official GST invoices, view delivery proof photos, or submit your UPI/NEFT payment UTR.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPayInvoiceNumber("");
                  setPayAmount(kpis.outstandingBalance > 0 ? String(kpis.outstandingBalance) : "");
                  setPayModalOpen(true);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
              >
                <CreditCard className="h-4 w-4" />
                <span>Report Payment (UPI / NEFT)</span>
              </button>
            </div>

            {invoices.length === 0 ? (
              <p className="text-sm text-slate-500 py-6">No invoices generated yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                      <th className="py-2.5 pr-4">Invoice #</th>
                      <th className="py-2.5 pr-4">Date</th>
                      <th className="py-2.5 pr-4">Order / DO</th>
                      <th className="py-2.5 pr-4 text-right">Total</th>
                      <th className="py-2.5 pr-4 text-right">Balance Due</th>
                      <th className="py-2.5 pr-4">Status</th>
                      <th className="py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {invoices.map((inv) => (
                      <tr key={inv.id} className="hover:bg-slate-50">
                        <td className="py-3 pr-4 font-mono font-bold text-[var(--iocl-navy)]">{inv.invoiceNumber}</td>
                        <td className="py-3 pr-4 text-slate-600">{inv.invoiceDate}</td>
                        <td className="py-3 pr-4 text-xs text-slate-600">
                          {inv.orderNumber || "-"} {inv.doNumber ? `• ${inv.doNumber}` : ""}
                        </td>
                        <td className="py-3 pr-4 text-right font-bold">{formatINR(inv.totalAmount)}</td>
                        <td className={`py-3 pr-4 text-right font-extrabold ${inv.balanceDue > 0 ? "text-rose-600" : "text-emerald-600"}`}>
                          {formatINR(inv.balanceDue)}
                        </td>
                        <td className="py-3 pr-4">
                          <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusBadgeClass(inv.paymentStatus)}`}>
                            {inv.paymentStatus}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                            <a
                              href={`${API_BASE}/api/v1/customer-portal/invoices/${inv.id}/pdf?token=${encodeURIComponent(token)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-[var(--iocl-navy)] hover:bg-slate-50"
                            >
                              <Download className="h-3.5 w-3.5" /> PDF
                            </a>
                            {(inv.signedInvoiceAckPhotoDataUrl || inv.podPhotoDataUrl) && (
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewPhoto({
                                    title: `${inv.invoiceNumber} — Delivery Proof`,
                                    url: inv.signedInvoiceAckPhotoDataUrl || inv.podPhotoDataUrl || "",
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-xs font-bold text-sky-700 hover:bg-sky-100 cursor-pointer"
                              >
                                <ImageIcon className="h-3.5 w-3.5" /> POD
                              </button>
                            )}
                            {inv.balanceDue > 0 && (
                              <button
                                type="button"
                                onClick={() => {
                                  setPayInvoiceNumber(inv.invoiceNumber);
                                  setPayAmount(String(inv.balanceDue));
                                  setPayModalOpen(true);
                                }}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                              >
                                Pay / UTR
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 4: LEDGER & CYLINDER STOCK ================= */}
        {activeTab === "ledger" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-[var(--iocl-navy)]">Account Statement &amp; Cylinder Stock</h2>
                <p className="text-xs text-slate-500">
                  Real-time financial khata and returnable empty cylinder balance.
                </p>
              </div>
              <div className="inline-flex rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setLedgerView("financial")}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
                    ledgerView === "financial" ? "bg-white text-[var(--iocl-navy)] shadow-xs" : "text-slate-600"
                  }`}
                >
                  Financial Ledger ({financialEntries.length})
                </button>
                <button
                  type="button"
                  onClick={() => setLedgerView("cylinders")}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
                    ledgerView === "cylinders" ? "bg-white text-[var(--iocl-navy)] shadow-xs" : "text-slate-600"
                  }`}
                >
                  Cylinder Stock &amp; Empties ({cylinderEntries.length})
                </button>
              </div>
            </div>

            {ledgerView === "financial" ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                      <th className="py-2.5 pr-4">Date</th>
                      <th className="py-2.5 pr-4">Reference</th>
                      <th className="py-2.5 pr-4">Description</th>
                      <th className="py-2.5 pr-4 text-right">Debit</th>
                      <th className="py-2.5 pr-4 text-right">Credit</th>
                      <th className="py-2.5 text-right">Running Bal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {financialEntries.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-6 text-center text-slate-500">
                          No ledger entries yet.
                        </td>
                      </tr>
                    ) : (
                      financialEntries.map((e) => (
                        <tr key={e.id}>
                          <td className="py-2.5 pr-4 text-slate-600">{e.date}</td>
                          <td className="py-2.5 pr-4 font-mono text-xs font-bold text-[var(--iocl-navy)]">{e.reference}</td>
                          <td className="py-2.5 pr-4 text-slate-700">{e.description}</td>
                          <td className="py-2.5 pr-4 text-right font-semibold text-rose-700">
                            {e.debit > 0 ? formatINR(e.debit) : "-"}
                          </td>
                          <td className="py-2.5 pr-4 text-right font-semibold text-emerald-700">
                            {e.credit > 0 ? formatINR(e.credit) : "-"}
                          </td>
                          <td className="py-2.5 text-right font-extrabold text-slate-900">
                            {formatINR(e.runningBalance)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                      <th className="py-2.5 pr-4">Date</th>
                      <th className="py-2.5 pr-4">DO #</th>
                      <th className="py-2.5 pr-4">Cylinders (Filled / Empty)</th>
                      <th className="py-2.5 pr-4 text-right">Filled Del.</th>
                      <th className="py-2.5 pr-4 text-right">Empties Ret.</th>
                      <th className="py-2.5 text-right">Held Bal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {cylinderEntries.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-6 text-center text-slate-500">
                          No cylinder delivery movements yet.
                        </td>
                      </tr>
                    ) : (
                      cylinderEntries.map((c) => (
                        <tr key={c.id}>
                          <td className="py-2.5 pr-4 text-slate-600">{c.date}</td>
                          <td className="py-2.5 pr-4 font-mono text-xs font-bold text-[var(--iocl-navy)]">{c.doNumber}</td>
                          <td className="py-2.5 pr-4 text-xs text-slate-700">{c.skuSummary}</td>
                          <td className="py-2.5 pr-4 text-right font-bold text-sky-700">+{c.filledDelivered}</td>
                          <td className="py-2.5 pr-4 text-right font-bold text-emerald-700">-{c.emptyReturned}</td>
                          <td className="py-2.5 text-right font-extrabold text-slate-900">{c.runningHeldBalance}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 5: MESSAGES & SUPPORT ================= */}
        {activeTab === "messages" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <form
                onSubmit={handleSendSupportMessage}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3.5"
              >
                <h2 className="text-base font-extrabold text-[var(--iocl-navy)]">Message Agency Support</h2>
                <p className="text-xs text-slate-500">
                  Raise a billing query, weight/leak complaint, or delivery schedule request.
                </p>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Category</label>
                  <select
                    value={msgCategory}
                    onChange={(e) => setMsgCategory(e.target.value as "GENERAL_NOTE" | "BILLING_DISPUTE" | "COMPLAINT")}
                    className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  >
                    <option value="GENERAL_NOTE">General Support / Delivery Request</option>
                    <option value="BILLING_DISPUTE">Invoice / Billing Query</option>
                    <option value="COMPLAINT">Cylinder Weight / Leak Complaint</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Subject</label>
                  <input
                    type="text"
                    required
                    value={msgSubject}
                    onChange={(e) => setMsgSubject(e.target.value)}
                    placeholder="e.g. Request early morning delivery tomorrow"
                    className="min-h-11 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Invoice / Order # (Optional)</label>
                  <input
                    type="text"
                    value={msgReference}
                    onChange={(e) => setMsgReference(e.target.value)}
                    placeholder="e.g. SINV-2026-00001"
                    className="min-h-11 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Message</label>
                  <textarea
                    rows={3}
                    required
                    value={msgBody}
                    onChange={(e) => setMsgBody(e.target.value)}
                    placeholder="Describe your request..."
                    className="w-full rounded-lg border border-slate-300 p-2.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingMsg}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--iocl-navy)] px-4 py-2.5 text-sm font-bold text-white hover:bg-[var(--iocl-navy-dark)] disabled:opacity-60 cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  <span>{submittingMsg ? "Sending..." : "Send to Agency Desk"}</span>
                </button>
              </form>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
                <h2 className="text-base font-extrabold text-[var(--iocl-navy)]">
                  Communications History ({communications.length})
                </h2>
                {communications.length === 0 ? (
                  <p className="text-sm text-slate-500">No messages or notifications yet.</p>
                ) : (
                  <div className="space-y-3">
                    {communications.map((m) => (
                      <div key={m.id} className="rounded-xl border border-slate-200 p-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-bold text-[var(--iocl-navy)]">
                            {m.subject || m.eventType}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            {new Date(m.createdAt).toLocaleString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-700 whitespace-pre-wrap">{m.message}</p>
                        {m.referenceNumber && (
                          <p className="mt-1.5 text-[11px] font-mono text-slate-500">Ref: {m.referenceNumber}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Report Payment Modal */}
      {payModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleReportPayment}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[var(--iocl-navy)]">Report UPI / NEFT Payment</h3>
              <button type="button" onClick={() => setPayModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Amount (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="min-h-11 w-full rounded-lg border border-slate-300 px-3 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Mode</label>
                <select
                  value={payMode}
                  onChange={(e) => setPayMode(e.target.value as "UPI" | "NEFT" | "RTGS" | "IMPS" | "CHEQUE")}
                  className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                >
                  <option value="UPI">UPI</option>
                  <option value="NEFT">NEFT</option>
                  <option value="RTGS">RTGS</option>
                  <option value="IMPS">IMPS</option>
                  <option value="CHEQUE">Cheque</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">UTR / Transaction Reference *</label>
              <input
                type="text"
                required
                value={payUtr}
                onChange={(e) => setPayUtr(e.target.value)}
                placeholder="e.g. 435612987654"
                className="min-h-11 w-full rounded-lg border border-slate-300 px-3 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Invoice # (Optional)</label>
              <input
                type="text"
                value={payInvoiceNumber}
                onChange={(e) => setPayInvoiceNumber(e.target.value)}
                placeholder="e.g. SINV-2026-00001"
                className="min-h-11 w-full rounded-lg border border-slate-300 px-3 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Notes</label>
              <input
                type="text"
                value={payNotes}
                onChange={(e) => setPayNotes(e.target.value)}
                placeholder="Bank name / remarks"
                className="min-h-11 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPayModalOpen(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingPay}
                className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
              >
                {submittingPay ? "Submitting..." : "Submit Payment Proof"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* POD / Signed Invoice Photo Preview Modal */}
      {previewPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs"
          onClick={() => setPreviewPhoto(null)}
        >
          <div
            className="max-w-2xl w-full rounded-2xl bg-white p-4 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[var(--iocl-navy)]">{previewPhoto.title}</h3>
              <button type="button" onClick={() => setPreviewPhoto(null)} className="text-slate-500 hover:text-slate-900">
                <X className="h-5 w-5" />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewPhoto.url}
              alt={previewPhoto.title}
              className="max-h-[75vh] w-full rounded-xl object-contain bg-slate-100"
            />
          </div>
        </div>
      )}
    </div>
  );
}
