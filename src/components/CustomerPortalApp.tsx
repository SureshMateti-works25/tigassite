"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Bell,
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
  Minus,
  Package,
  Phone,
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
const LAST_SEEN_NOTIF_KEY = "tigas_cp_last_seen_notif";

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
  customerReportedFilledQty?: number;
  customerReportedEmptyQty?: number;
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
  customerReportedFilledQty?: number;
  customerReportedEmptyQty?: number;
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
  customerReportedFilledQty?: number;
  customerReportedEmptyQty?: number;
  items: Array<{
    skuId: string;
    skuName: string;
    orderedQty: number;
    deliveredQty: number;
    remainingQty: number;
    agreedUnitPrice: number;
    customerReportedFilledQty?: number;
    customerReportedEmptyQty?: number;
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
  signatureDataUrl?: string;
  signedInvoiceAckPhotoDataUrl?: string;
  recipientName?: string;
  items: Array<{ skuId: string; skuName: string; qty: number; unitPrice: number; lineAmount: number }>;
}

interface PortalDeliveryEvidence {
  id: string;
  date: string;
  doNumber: string;
  orderNumber: string;
  invoiceId?: string;
  invoiceNumber?: string;
  recipientName?: string;
  skuSummary: string;
  podPhotoDataUrl?: string;
  signatureDataUrl?: string;
  signedInvoiceAckPhotoDataUrl?: string;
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

interface LiveCylinderTracker {
  salesOrderId: string;
  orderNumber: string;
  orderDate: string;
  requestedDeliveryDate?: string;
  orderStatus: string;
  stageIndex: number;
  stageLabel: string;
  totalCylinders: number;
  filledDelivered: number;
  emptiesCollected: number;
  itemsSummary: string;
  doNumber?: string;
  tripNumber?: string;
  vehicleRegNo?: string;
  driverName?: string;
  deliveryOtp?: string;
  recipientName?: string;
  podPhotoDataUrl?: string;
  signatureDataUrl?: string;
  signedInvoiceAckPhotoDataUrl?: string;
  invoiceNumber?: string;
  invoiceId?: string;
  updatedAt: string;
}

interface SupportContactItem {
  label: string;
  roleLabel: string;
  name: string;
  phone: string;
}

interface CylinderStockBySku {
  skuId: string;
  skuName: string;
  filledDelivered: number;
  emptyReturned: number;
  netHeld: number;
}

interface OverviewPayload {
  customer: CustomerProfile;
  kpis: {
    openingDue: number;
    totalBilled: number;
    totalPaid: number;
    outstandingBalance: number;
    totalFilledDelivered?: number;
    totalEmptiesReturned?: number;
    cylindersHeld: number;
    unpaidInvoicesCount: number;
    activeOrdersCount: number;
    totalOrdersCount: number;
  };
  activeDeliveries: ActiveDelivery[];
  liveTrackers?: LiveCylinderTracker[];
  cylinderStockBySku?: CylinderStockBySku[];
  lastOrder: SalesOrder | null;
  catalog: CatalogItem[];
  supportContacts?: {
    businessQuery?: SupportContactItem;
    orderQuery?: SupportContactItem;
    leakageQuery?: SupportContactItem;
    emergencyHelpline?: string;
  };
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
  const [evidences, setEvidences] = useState<PortalDeliveryEvidence[]>([]);
  const [billsSubTab, setBillsSubTab] = useState<"invoices" | "evidences">("invoices");
  const [financialEntries, setFinancialEntries] = useState<FinancialLedgerEntry[]>([]);
  const [cylinderEntries, setCylinderEntries] = useState<CylinderLedgerEntry[]>([]);
  const [communications, setCommunications] = useState<PortalComm[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  // Orders exclusive view: "history" (List First) vs "new" (Data Entry Form)
  const [ordersSubTab, setOrdersSubTab] = useState<"new" | "history">("history");
  const [orderMode, setOrderMode] = useState<"REFILL_ORDER" | "CUSTOMER_PO">("REFILL_ORDER");
  const [orderLines, setOrderLines] = useState<
    Array<{ skuId: string; qty: number; reportedFilledQty: string; reportedEmptyQty: string }>
  >([]);
  const [requestedDeliveryDate, setRequestedDeliveryDate] = useState("");
  const [orderPriority, setOrderPriority] = useState<"NORMAL" | "HIGH" | "URGENT">("NORMAL");
  const [selectedPoId, setSelectedPoId] = useState("");
  const [customerPoNumber, setCustomerPoNumber] = useState("");
  const [orderNotes, setOrderNotes] = useState("");
  const [submittingOrder, setSubmittingOrder] = useState(false);

  // Payment Report Bottom-Sheet Modal state
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [payInvoiceNumber, setPayInvoiceNumber] = useState("");
  const [payAmount, setPayAmount] = useState("");
  const [payMode, setPayMode] = useState<"UPI" | "NEFT" | "RTGS" | "IMPS" | "CHEQUE">("UPI");
  const [payUtr, setPayUtr] = useState("");
  const [payNotes, setPayNotes] = useState("");
  const [submittingPay, setSubmittingPay] = useState(false);

  // Evidence Photo Lightbox state
  const [previewPhoto, setPreviewPhoto] = useState<{ title: string; url: string } | null>(null);

  // Cylinder & Delivery Notifications Drawer state
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false);
  const [lastSeenNotifIso, setLastSeenNotifIso] = useState<string>("");

  // Ledger sub-tab
  const [ledgerView, setLedgerView] = useState<"financial" | "cylinders">("financial");

  // Support sub-tab on mobile: "new" vs "inbox"
  const [msgSubTab, setMsgSubTab] = useState<"inbox" | "new">("inbox");
  const [msgCategory, setMsgCategory] = useState<"GENERAL_NOTE" | "BILLING_DISPUTE" | "COMPLAINT">("GENERAL_NOTE");
  const [msgSubject, setMsgSubject] = useState("");
  const [msgReference, setMsgReference] = useState("");
  const [msgBody, setMsgBody] = useState("");
  const [submittingMsg, setSubmittingMsg] = useState(false);

  const showToast = useCallback((kind: "success" | "error", text: string) => {
    setToast({ kind, text });
    setTimeout(() => setToast(null), 4500);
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
          apiFetch<{ invoices: PortalInvoice[]; evidences?: PortalDeliveryEvidence[] }>("/invoices", undefined, authToken),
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
        setEvidences(inv.evidences || []);
        setFinancialEntries(led.financialEntries || []);
        setCylinderEntries(led.cylinderEntries || []);
        setCommunications(comm.communications || []);
        if (ov.catalog.length > 0) {
          setOrderLines((prev) =>
            prev.length > 0
              ? prev
              : [{ skuId: ov.catalog[0].skuId, qty: 5, reportedFilledQty: "", reportedEmptyQty: "" }],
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
    const savedSeen = typeof window !== "undefined" ? localStorage.getItem(LAST_SEEN_NOTIF_KEY) || "" : "";
    if (savedSeen) setLastSeenNotifIso(savedSeen);
    const saved = typeof window !== "undefined" ? localStorage.getItem(TOKEN_STORAGE_KEY) : null;
    if (saved) {
      setToken(saved);
      void loadAllPortalData(saved).finally(() => setBooting(false));
    } else {
      setBooting(false);
    }
  }, [loadAllPortalData]);

  // Auto-refresh live cylinder status & notifications every 30s while signed in
  useEffect(() => {
    if (!token) return;
    const timer = setInterval(() => {
      void loadAllPortalData(token);
    }, 30000);
    return () => clearInterval(timer);
  }, [token, loadAllPortalData]);

  const unreadNotifCount = useMemo(() => {
    if (!communications.length) return 0;
    if (!lastSeenNotifIso) return communications.length;
    return communications.filter((c) => c.createdAt > lastSeenNotifIso).length;
  }, [communications, lastSeenNotifIso]);

  const openNotificationsDrawer = () => {
    setNotifDrawerOpen(true);
    const newest = communications[0]?.createdAt || new Date().toISOString();
    setLastSeenNotifIso(newest);
    if (typeof window !== "undefined") {
      localStorage.setItem(LAST_SEEN_NOTIF_KEY, newest);
    }
  };

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!identifier.trim()) {
      setAuthError("Enter your registered Mobile Number, Email, or Customer Code.");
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
      showToast("success", "Signed in successfully!");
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
      showToast("error", "Select at least one cylinder product.");
      return;
    }
    setSubmittingOrder(true);
    try {
      const itemsPayload = valid.map((l) => ({
        skuId: l.skuId,
        qty: l.qty,
        customerReportedFilledQty: l.reportedFilledQty !== "" ? Number(l.reportedFilledQty) : undefined,
        customerReportedEmptyQty: l.reportedEmptyQty !== "" ? Number(l.reportedEmptyQty) : undefined,
      }));
      const hasAnyFilled = itemsPayload.some((i) => i.customerReportedFilledQty !== undefined);
      const hasAnyEmpty = itemsPayload.some((i) => i.customerReportedEmptyQty !== undefined);
      const totalFilled = hasAnyFilled
        ? itemsPayload.reduce((s, i) => s + (i.customerReportedFilledQty ?? 0), 0)
        : undefined;
      const totalEmpty = hasAnyEmpty
        ? itemsPayload.reduce((s, i) => s + (i.customerReportedEmptyQty ?? 0), 0)
        : undefined;

      const res = await apiFetch<{
        mode: string;
        salesOrder?: SalesOrder;
        customerPO?: CustomerPO;
      }>("/orders", {
        method: "POST",
        body: JSON.stringify({
          mode: orderMode,
          items: itemsPayload,
          requestedDeliveryDate: requestedDeliveryDate || istToday(),
          priority: orderPriority,
          customerPoId: orderMode === "REFILL_ORDER" && selectedPoId ? selectedPoId : undefined,
          customerPoNumber: customerPoNumber.trim() || undefined,
          customerReportedFilledQty: totalFilled,
          customerReportedEmptyQty: totalEmpty,
          notes: orderNotes.trim() || undefined,
        }),
      });
      const refNum =
        res.mode === "CUSTOMER_PO" ? res.customerPO?.poNumber : res.salesOrder?.orderNumber;
      showToast(
        "success",
        `${res.mode === "CUSTOMER_PO" ? "PO" : "Order"} ${refNum || ""} placed!`,
      );
      setSelectedPoId("");
      setCustomerPoNumber("");
      setOrderLines((prev) =>
        prev.map((l) => ({ ...l, reportedFilledQty: "", reportedEmptyQty: "" })),
      );
      setOrderNotes("");
      setOrdersSubTab("history");
      await loadAllPortalData(token);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to submit order");
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handleQuickBookFromHome = (skuId: string, qty: number) => {
    setOrderMode("REFILL_ORDER");
    setOrderLines([{ skuId, qty, reportedFilledQty: "", reportedEmptyQty: "" }]);
    setRequestedDeliveryDate(istToday());
    setOrdersSubTab("new");
    setActiveTab("orders");
    showToast("success", `Pre-filled ${qty} cylinder(s). Tap Place Refill Order!`);
  };

  const handleRepeatLastOrder = () => {
    if (!overview?.lastOrder?.items?.length) return;
    setOrderMode("REFILL_ORDER");
    setOrderLines(
      overview.lastOrder.items.map((it) => ({
        skuId: it.skuId,
        qty: Math.max(1, Number(it.qty || 1)),
        reportedFilledQty: "",
        reportedEmptyQty: "",
      })),
    );
    setRequestedDeliveryDate(istToday());
    setOrdersSubTab("new");
    setActiveTab("orders");
    showToast("success", `Pre-filled from ${overview.lastOrder.orderNumber}. Tap Place Order!`);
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
      showToast("success", "Payment UTR submitted for verification!");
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
      showToast("success", "Message sent to Agency Support.");
      setMsgSubject("");
      setMsgReference("");
      setMsgBody("");
      setMsgSubTab("inbox");
      await loadAllPortalData(token);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Could not send message");
    } finally {
      setSubmittingMsg(false);
    }
  };

  if (booting) {
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-md items-center justify-center px-4">
        <div className="flex flex-col items-center gap-3 text-slate-600">
          <RefreshCw className="h-6 w-6 animate-spin text-[var(--iocl-navy)]" />
          <span className="text-sm font-semibold">Opening Customer Portal...</span>
        </div>
      </div>
    );
  }

  // =========================================================================
  // LOGGED-OUT VIEW: MOBILE-FIRST OTP LOGIN (Login Card FIRST above the fold!)
  // =========================================================================
  if (!token || !overview) {
    return (
      <section className="min-h-[80vh] bg-gradient-to-b from-slate-50 via-white to-slate-100 py-5 sm:py-12">
        <div className="mx-auto max-w-5xl px-3.5 sm:px-6">
          <div className="flex flex-col gap-6 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10">
            {/* Login Card FIRST on mobile (order-1), right side on desktop (lg:order-2) */}
            <div className="order-1 lg:order-2 lg:col-span-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-lg shadow-slate-900/5">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--iocl-navy)] text-white">
                    <KeyRound className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h1 className="text-lg sm:text-xl font-extrabold text-[var(--iocl-navy)] leading-tight">
                      Customer Portal Login
                    </h1>
                    <p className="text-xs text-slate-500 truncate">
                      {AGENCY.shortName} • OTP Sign-In
                    </p>
                  </div>
                </div>

                {authError && (
                  <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs sm:text-sm text-rose-800">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    <span>{authError}</span>
                  </div>
                )}

                {!challengeId ? (
                  <form onSubmit={handleRequestOtp} className="space-y-4">
                    <div>
                      <label htmlFor="cp-identifier" className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                        Mobile Number, Email, Customer Code, or Company Name
                      </label>
                      <input
                        id="cp-identifier"
                        type="text"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder="e.g. 9848012345 or Indane-HYD-KTD-02"
                        className="form-control"
                        autoComplete="username"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={authLoading}
                      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--iocl-navy)] px-5 py-3 text-base font-bold text-white shadow-sm active:scale-[0.99] hover:bg-[var(--iocl-navy-dark)] disabled:opacity-60 transition cursor-pointer"
                    >
                      {authLoading ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          <span>Sending OTP...</span>
                        </>
                      ) : (
                        <>
                          <span>Get Login OTP</span>
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="space-y-4">
                    <div className="rounded-xl border border-sky-200 bg-sky-50 p-3.5 text-sm">
                      <p className="font-extrabold text-[var(--iocl-navy)]">{otpCustomerName}</p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        OTP ready{otpMaskedInfo ? ` (${otpMaskedInfo})` : ""}. Valid 10 mins.
                      </p>
                      {devOtpHint && (
                        <div className="mt-2 inline-flex items-center gap-2 rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900">
                          <span>UAT OTP:</span>
                          <span className="font-mono text-sm tracking-widest">{devOtpHint}</span>
                        </div>
                      )}
                    </div>
                    <div>
                      <label htmlFor="cp-otp" className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                        Enter 6-Digit OTP
                      </label>
                      <input
                        id="cp-otp"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                        placeholder="••••••"
                        className="form-control font-mono text-center text-xl tracking-[0.35em]"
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
                        className="min-h-12 rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-700 cursor-pointer"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        disabled={authLoading}
                        className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--iocl-orange)] px-5 py-3 text-base font-bold text-white shadow-sm active:scale-[0.99] hover:bg-[var(--iocl-orange-dark)] disabled:opacity-60 transition cursor-pointer"
                      >
                        {authLoading ? "Verifying..." : "Verify & Login"}
                      </button>
                    </div>
                  </form>
                )}

                <p className="mt-4 text-center text-xs text-slate-500">
                  Need help? Call{" "}
                  <a href={AGENCY.phoneHref} className="font-bold text-[var(--iocl-navy)] underline">
                    {AGENCY.phone}
                  </a>
                </p>
              </div>
            </div>

            {/* Feature Highlights SECOND on mobile (order-2), left side on desktop (lg:order-1) */}
            <div className="order-2 lg:order-1 lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--iocl-orange-dark)]">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Self-Service B2B LPG Portal</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--iocl-navy)] leading-tight">
                Orders, GST Invoices &amp; Ledger on Your Phone
              </h2>
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                {[
                  { icon: Flame, title: "1-Tap Refill", desc: "Live contract rates & POs" },
                  { icon: FileText, title: "GST Invoices", desc: "Instant PDF & POD photos" },
                  { icon: History, title: "Khata & Stock", desc: "Balance & empty returns" },
                  { icon: CreditCard, title: "UPI / NEFT", desc: "Submit UTR & get receipts" },
                ].map((f) => (
                  <div key={f.title} className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs">
                    <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[var(--iocl-navy)]">
                      <f.icon className="h-4 w-4 shrink-0 text-[var(--iocl-orange)]" />
                      <span>{f.title}</span>
                    </div>
                    <p className="mt-1 text-[11px] sm:text-xs text-slate-600">{f.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // LOGGED-IN VIEW: MOBILE-FIRST APP SHELL + FIXED BOTTOM NAV BAR
  // =========================================================================
  const { customer, kpis, activeDeliveries, lastOrder, catalog } = overview;

  const navTabs: Array<{ id: PortalTab; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }>; badge?: number }> = [
    { id: "overview", label: "Home", shortLabel: "Home", icon: Flame },
    { id: "orders", label: "Orders & POs", shortLabel: "Order", icon: Package, badge: kpis.activeOrdersCount || undefined },
    { id: "invoices", label: "Invoices", shortLabel: "Bills", icon: FileText, badge: kpis.unpaidInvoicesCount || undefined },
    { id: "ledger", label: "Ledger & Stock", shortLabel: "Ledger", icon: History },
    { id: "messages", label: "Support", shortLabel: "Help", icon: MessageSquare },
  ];

  return (
    <div className="min-h-[80vh] bg-slate-50 pb-24 md:pb-12">
      {/* Floating Top-Center Mobile Toast */}
      {toast && (
        <div
          className={`fixed top-20 left-1/2 z-50 -translate-x-1/2 flex w-[calc(100%-2rem)] max-w-md items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-bold shadow-xl ${
            toast.kind === "success"
              ? "border-emerald-300 bg-emerald-600 text-white"
              : "border-rose-300 bg-rose-600 text-white"
          }`}
        >
          {toast.kind === "success" ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
          <span className="flex-1">{toast.text}</span>
          <button type="button" onClick={() => setToast(null)} className="p-1 opacity-80 hover:opacity-100">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Compact Mobile-First Customer Header */}
      <div className="bg-[var(--iocl-navy)] text-white">
        <div className="mx-auto max-w-6xl px-3.5 py-4 sm:px-6 sm:py-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
                <Building2 className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{customer.agencyName}</span>
              </div>
              <h1 className="mt-0.5 text-lg sm:text-2xl font-extrabold tracking-tight leading-snug truncate">
                {customer.legalName}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-300">
                <span className="font-mono text-white">{customer.codename}</span>
                {customer.gstin && <span className="font-mono text-amber-200">GST: {customer.gstin}</span>}
              </div>
            </div>

            {/* Compact Icon Actions on Mobile, Labeled on Desktop */}
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={openNotificationsDrawer}
                aria-label="Cylinder & Delivery Notifications"
                className="relative inline-flex h-10 w-10 sm:w-auto sm:px-3 items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/10 text-xs font-semibold text-white active:scale-95 hover:bg-white/20 cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                <span className="hidden sm:inline">Alerts</span>
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--iocl-orange)] px-1 text-[10px] font-extrabold text-white ring-2 ring-[var(--iocl-navy)]">
                    {unreadNotifCount > 9 ? "9+" : unreadNotifCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => token && loadAllPortalData(token)}
                disabled={loadingData}
                aria-label="Refresh portal data"
                className="inline-flex h-10 w-10 sm:w-auto sm:px-3 items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/10 text-xs font-semibold text-white active:scale-95 hover:bg-white/20 cursor-pointer"
              >
                <RefreshCw className={`h-4 w-4 ${loadingData ? "animate-spin" : ""}`} />
                <span className="hidden sm:inline">Refresh</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Sign out"
                className="inline-flex h-10 w-10 sm:w-auto sm:px-3 items-center justify-center gap-1.5 rounded-xl bg-rose-600/85 text-xs font-semibold text-white active:scale-95 hover:bg-rose-600 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>

          {/* Desktop-Only Top Tabs (Mobile uses Fixed Bottom App Navigation Bar!) */}
          <div className="hidden md:flex mt-5 gap-1.5">
            {navTabs.map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`inline-flex items-center gap-2 rounded-t-xl px-4 py-2.5 text-sm font-bold transition-colors cursor-pointer ${
                    active
                      ? "bg-slate-50 text-[var(--iocl-navy)]"
                      : "text-slate-200 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <t.icon className="h-4 w-4" />
                  <span>{t.label}</span>
                  {t.badge ? (
                    <span className="rounded-full bg-[var(--iocl-orange)] px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                      {t.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="mx-auto max-w-6xl px-3.5 pt-4 sm:px-6 sm:pt-6 space-y-4 sm:space-y-5">
        {/* ================= TAB 1: HOME / OVERVIEW ================= */}
        {activeTab === "overview" && (
          <>
            {/* 2x2 KPI Grid right above the fold on mobile */}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
              <button
                type="button"
                onClick={() => setActiveTab("invoices")}
                className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 text-left shadow-2xs active:scale-[0.98] transition cursor-pointer"
              >
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Balance Due</p>
                <p className={`mt-1 text-lg sm:text-2xl font-extrabold truncate ${kpis.outstandingBalance > 0 ? "text-rose-600" : "text-emerald-600"}`}>
                  {formatINR(kpis.outstandingBalance)}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {kpis.unpaidInvoicesCount} unpaid bill{kpis.unpaidInvoicesCount === 1 ? "" : "s"}
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setLedgerView("cylinders");
                  setActiveTab("ledger");
                }}
                className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 text-left shadow-2xs active:scale-[0.98] transition cursor-pointer"
              >
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Cylinders Held</p>
                <p className="mt-1 text-lg sm:text-2xl font-extrabold text-[var(--iocl-navy)]">{kpis.cylindersHeld}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">Empties at site</p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setOrdersSubTab("history");
                  setActiveTab("orders");
                }}
                className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 text-left shadow-2xs active:scale-[0.98] transition cursor-pointer"
              >
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Active Orders</p>
                <p className="mt-1 text-lg sm:text-2xl font-extrabold text-[var(--iocl-orange-dark)]">{kpis.activeOrdersCount}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">{kpis.totalOrdersCount} total</p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setLedgerView("financial");
                  setActiveTab("ledger");
                }}
                className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 text-left shadow-2xs active:scale-[0.98] transition cursor-pointer"
              >
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Paid (YTD)</p>
                <p className="mt-1 text-lg sm:text-2xl font-extrabold text-emerald-700 truncate">{formatINR(kpis.totalPaid)}</p>
                <p className="mt-0.5 text-[11px] text-slate-500 truncate">Billed {formatINR(kpis.totalBilled)}</p>
              </button>
            </div>

            {/* Thumb-Friendly Quick Action Buttons */}
            <div className="grid grid-cols-2 gap-2.5 sm:max-w-lg sm:grid-cols-3">
              <button
                type="button"
                onClick={() => {
                  setOrderMode("REFILL_ORDER");
                  setOrdersSubTab("new");
                  setActiveTab("orders");
                }}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--iocl-orange)] px-3 py-3 text-sm font-extrabold text-white shadow-sm active:scale-[0.98] hover:bg-[var(--iocl-orange-dark)] cursor-pointer"
              >
                <Flame className="h-4 w-4" />
                <span>Book Cylinder</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOrderMode("CUSTOMER_PO");
                  setOrdersSubTab("new");
                  setActiveTab("orders");
                }}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--iocl-navy)] px-3 py-3 text-sm font-extrabold text-white shadow-sm active:scale-[0.98] hover:bg-[var(--iocl-navy-dark)] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>New PO</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPayInvoiceNumber("");
                  setPayAmount(kpis.outstandingBalance > 0 ? String(kpis.outstandingBalance) : "");
                  setPayModalOpen(true);
                }}
                className="col-span-2 sm:col-span-1 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-3 text-sm font-extrabold text-white shadow-sm active:scale-[0.98] hover:bg-emerald-700 cursor-pointer"
              >
                <CreditCard className="h-4 w-4" />
                <span>Pay / UTR</span>
              </button>
            </div>

            {/* Always-Visible 1-Tap Quick Reorder / Book Cylinders Card */}
            <div className="rounded-2xl border border-orange-200 bg-gradient-to-r from-orange-50 to-amber-50 p-4 space-y-3">
              {lastOrder ? (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--iocl-orange-dark)]">
                      🔥 1-Tap Quick Reorder
                    </p>
                    <p className="text-sm sm:text-base font-extrabold text-[var(--iocl-navy)]">
                      {lastOrder.items.map((i) => `${i.skuName} × ${i.qty}`).join(", ")}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Last order {lastOrder.orderNumber} • {formatINR(lastOrder.totalBeforeTax)}
                    </p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleRepeatLastOrder}
                      className="inline-flex min-h-11 flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl bg-[var(--iocl-navy)] px-4 py-2.5 text-sm font-bold text-white active:scale-[0.98] hover:bg-[var(--iocl-navy-dark)] cursor-pointer"
                    >
                      <Repeat className="h-4 w-4" />
                      <span>Repeat Order</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--iocl-orange-dark)]">
                      🔥 1-Tap Book Cylinders
                    </p>
                    <p className="text-sm font-extrabold text-[var(--iocl-navy)]">
                      Tap a quick pack below to book your LPG refill instantly
                    </p>
                  </div>
                  {catalog.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {[2, 5, 10].map((qty) => (
                        <button
                          key={qty}
                          type="button"
                          onClick={() => handleQuickBookFromHome(catalog[0].skuId, qty)}
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--iocl-navy)] px-3.5 py-2 text-xs font-extrabold text-white active:scale-[0.98] hover:bg-[var(--iocl-navy-dark)] cursor-pointer"
                        >
                          <Flame className="h-3.5 w-3.5 text-amber-300" />
                          <span>Book {qty} × {catalog[0].name}</span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setOrdersSubTab("new");
                        setActiveTab("orders");
                      }}
                      className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--iocl-navy)] px-4 py-2 text-sm font-bold text-white cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Book Cylinders Now</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Live 5-Step Cylinder Trackers + Rate Card */}
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 text-sm sm:text-base font-extrabold text-[var(--iocl-navy)]">
                    <Truck className="h-4 w-4 text-[var(--iocl-orange)]" />
                    <span>Live Cylinder Tracking ({overview.liveTrackers?.length ?? activeDeliveries.length})</span>
                  </h2>
                  <button
                    type="button"
                    onClick={openNotificationsDrawer}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-[var(--iocl-navy)] hover:bg-slate-200 cursor-pointer"
                  >
                    <Bell className="h-3.5 w-3.5 text-[var(--iocl-orange)]" />
                    <span>Alerts{unreadNotifCount > 0 ? ` (${unreadNotifCount})` : ""}</span>
                  </button>
                </div>
                {overview.liveTrackers && overview.liveTrackers.length > 0 ? (
                  <div className="space-y-3">
                    {overview.liveTrackers.map((tr) => {
                      const steps = ["Placed", "Approved", "Trip", "On Way", "Delivered"];
                      return (
                        <div key={tr.salesOrderId} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <span className="font-mono text-sm font-extrabold text-[var(--iocl-navy)]">{tr.orderNumber}</span>
                              {tr.doNumber && <span className="ml-2 font-mono text-[11px] text-slate-500">{tr.doNumber}</span>}
                              <p className="text-xs text-slate-700 mt-0.5 truncate">{tr.itemsSummary}</p>
                            </div>
                            <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${statusBadgeClass(tr.stageIndex === 4 ? "DELIVERED" : tr.stageIndex === 3 ? "DISPATCHED" : tr.orderStatus)}`}>
                              {tr.stageLabel}
                            </span>
                          </div>

                          {/* 5-Step Progress Bar */}
                          <div className="grid grid-cols-5 gap-1 pt-1">
                            {steps.map((lbl, idx) => {
                              const done = idx <= tr.stageIndex;
                              return (
                                <div key={lbl} className="flex flex-col items-center gap-1">
                                  <div className={`h-1.5 w-full rounded-full ${done ? (tr.stageIndex === 4 ? "bg-emerald-500" : "bg-[var(--iocl-orange)]") : "bg-slate-200"}`} />
                                  <span className={`text-[10px] font-bold ${done ? "text-[var(--iocl-navy)]" : "text-slate-400"}`}>{lbl}</span>
                                </div>
                              );
                            })}
                          </div>

                          {/* Driver / Vehicle / OTP / Empties Info */}
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600">
                            {tr.vehicleRegNo && <span>Truck: <strong className="font-mono text-slate-900">{tr.vehicleRegNo}</strong></span>}
                            {tr.driverName && <span>Driver: <strong className="text-slate-900">{tr.driverName}</strong></span>}
                            {tr.stageIndex === 4 && (
                              <span className="text-emerald-700 font-bold">
                                Delivered: {tr.filledDelivered}F / Empties: {tr.emptiesCollected}E
                              </span>
                            )}
                          </div>

                          {tr.deliveryOtp && (
                            <div className="flex items-center justify-between rounded-lg bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-950">
                              <span>Delivery OTP (share with driver):</span>
                              <span className="font-mono text-base tracking-widest">{tr.deliveryOtp}</span>
                            </div>
                          )}

                          {(tr.invoiceId || tr.signedInvoiceAckPhotoDataUrl || tr.podPhotoDataUrl || tr.signatureDataUrl) && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {tr.invoiceId && (
                                <a
                                  href={`${API_BASE}/api/v1/customer-portal/invoices/${tr.invoiceId}/pdf?token=${encodeURIComponent(token)}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[var(--iocl-navy)] hover:bg-slate-50"
                                >
                                  <Download className="h-3.5 w-3.5" />
                                  <span>Invoice PDF ({tr.invoiceNumber})</span>
                                </a>
                              )}
                              {tr.signedInvoiceAckPhotoDataUrl && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPreviewPhoto({
                                      title: `${tr.orderNumber} — Signed Delivery Acknowledgement`,
                                      url: tr.signedInvoiceAckPhotoDataUrl || "",
                                    })
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-800 cursor-pointer"
                                >
                                  <ImageIcon className="h-3.5 w-3.5" />
                                  <span>Signed Ack</span>
                                </button>
                              )}
                              {tr.podPhotoDataUrl && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPreviewPhoto({
                                      title: `${tr.orderNumber} — Delivery POD Photo`,
                                      url: tr.podPhotoDataUrl || "",
                                    })
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-[11px] font-bold text-sky-800 cursor-pointer"
                                >
                                  <ImageIcon className="h-3.5 w-3.5" />
                                  <span>POD Photo</span>
                                </button>
                              )}
                              {tr.signatureDataUrl && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPreviewPhoto({
                                      title: `${tr.orderNumber} — Recipient Signature${tr.recipientName ? ` (${tr.recipientName})` : ""}`,
                                      url: tr.signatureDataUrl || "",
                                    })
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg border border-purple-200 bg-purple-50 px-2.5 py-1.5 text-[11px] font-bold text-purple-800 cursor-pointer"
                                >
                                  <ImageIcon className="h-3.5 w-3.5" />
                                  <span>Signature</span>
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : activeDeliveries.length === 0 ? (
                  <p className="text-xs sm:text-sm text-slate-500 py-2">
                    No active cylinder orders right now. Place a refill order to track it live!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {activeDeliveries.map((d) => (
                      <div key={d.id} className="rounded-xl border border-sky-200 bg-sky-50/60 p-3.5 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-sm font-extrabold text-[var(--iocl-navy)]">{d.doNumber}</span>
                          <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusBadgeClass(d.status)}`}>
                            {d.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700">
                          {d.driverName ? `Driver: ${d.driverName}` : "Driver assigning"}{" "}
                          {d.vehicleRegNo ? `• ${d.vehicleRegNo}` : ""}
                        </p>
                        {d.deliveryOtp && (
                          <div className="flex items-center justify-between rounded-lg bg-amber-100 px-3 py-2 text-xs font-bold text-amber-950">
                            <span>Delivery OTP:</span>
                            <span className="font-mono text-base tracking-widest">{d.deliveryOtp}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
                <h2 className="text-sm sm:text-base font-extrabold text-[var(--iocl-navy)] mb-1">
                  Your Contract Rates
                </h2>
                <p className="text-xs text-slate-500 mb-3">Auto-applied on every portal order.</p>
                {catalog.length === 0 ? (
                  <p className="text-xs text-slate-500">No active products configured.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {catalog.map((c) => {
                      const discounted = c.customerUnitPrice < c.basePrice;
                      return (
                        <div key={c.skuId} className="flex items-center justify-between gap-3 py-2.5">
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">{c.name}</p>
                            <p className="text-[11px] text-slate-500">GST {c.gstRate}% • HSN {c.hsnCode}</p>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="text-sm font-extrabold text-[var(--iocl-navy)]">
                              {formatINR(c.customerUnitPrice)}
                            </p>
                            {discounted && (
                              <p className="text-[10px] font-bold text-emerald-700">
                                <span className="line-through text-slate-400 mr-1">{formatINR(c.basePrice)}</span>
                                Special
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
          </>
        )}

        {/* ================= TAB 2: ORDERS & POs ================= */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            {/* Customer Cylinder Stock Summary Strip (Full Delivered / Empties Returned / Held at Site) */}
            <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-3.5 sm:p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--iocl-navy)]">
                  🛢️ Your Current Cylinder Balance
                </span>
                <span className="rounded-full bg-[var(--iocl-navy)] px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                  {kpis.cylindersHeld} Held at Site
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-white border border-sky-100 p-2">
                  <span className="block text-[10px] font-bold text-slate-500">Full Delivered</span>
                  <strong className="text-sm sm:text-base font-extrabold text-sky-700">
                    {kpis.totalFilledDelivered ?? 0}
                  </strong>
                </div>
                <div className="rounded-xl bg-white border border-sky-100 p-2">
                  <span className="block text-[10px] font-bold text-slate-500">Empties Returned</span>
                  <strong className="text-sm sm:text-base font-extrabold text-emerald-700">
                    {kpis.totalEmptiesReturned ?? 0}
                  </strong>
                </div>
                <div className="rounded-xl bg-white border border-sky-100 p-2">
                  <span className="block text-[10px] font-bold text-slate-500">Empties / Held</span>
                  <strong className="text-sm sm:text-base font-extrabold text-[var(--iocl-orange-dark)]">
                    {kpis.cylindersHeld}
                  </strong>
                </div>
              </div>
              {overview.cylinderStockBySku && overview.cylinderStockBySku.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {overview.cylinderStockBySku.map((sk) => (
                    <span
                      key={sk.skuId}
                      className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-700"
                    >
                      <strong className="text-[var(--iocl-navy)]">{sk.skuName}:</strong> {sk.netHeld} held ({sk.filledDelivered}F / {sk.emptyReturned}E)
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Exclusive List vs. Data Entry View (Never side-by-side) */}
            {ordersSubTab === "new" ? (
              <div className="mx-auto max-w-2xl space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setOrdersSubTab("history")}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <span>← Back to Orders &amp; POs List</span>
                  </button>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--iocl-navy)]">
                    {orderMode === "CUSTOMER_PO" ? "New Purchase Order" : "Book Refill Cylinders"}
                  </span>
                </div>
                <form
                  onSubmit={handleSubmitOrder}
                  className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-2xs space-y-4"
                >
                  <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
                    <button
                      type="button"
                      onClick={() => setOrderMode("REFILL_ORDER")}
                      className={`min-h-10 rounded-lg text-xs font-extrabold cursor-pointer ${
                        orderMode === "REFILL_ORDER" ? "bg-white text-[var(--iocl-navy)] shadow-xs" : "text-slate-600"
                      }`}
                    >
                      Refill Order
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrderMode("CUSTOMER_PO")}
                      className={`min-h-10 rounded-lg text-xs font-extrabold cursor-pointer ${
                        orderMode === "CUSTOMER_PO" ? "bg-white text-[var(--iocl-navy)] shadow-xs" : "text-slate-600"
                      }`}
                    >
                      Purchase Order
                    </button>
                  </div>

                  {/* Mobile-Friendly Product Cards with +/- Steppers */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                        Select Cylinders
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (!catalog[0]) return;
                          const used = new Set(orderLines.map((l) => l.skuId));
                          const nextCat = catalog.find((c) => !used.has(c.skuId)) || catalog[0];
                          setOrderLines((prev) => [
                            ...prev,
                            { skuId: nextCat.skuId, qty: 1, reportedFilledQty: "", reportedEmptyQty: "" },
                          ]);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-orange-50 px-2.5 py-1.5 text-xs font-bold text-[var(--iocl-orange-dark)] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Item
                      </button>
                    </div>

                    {orderLines.map((line, idx) => {
                      const cat = catalog.find((c) => c.skuId === line.skuId);
                      const lineTotal = (cat?.customerUnitPrice || 0) * line.qty;
                      const skuStock = overview?.cylinderStockBySku?.find((s) => s.skuId === line.skuId);
                      return (
                        <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2.5">
                          <div className="flex items-center gap-2">
                            <select
                              value={line.skuId}
                              onChange={(e) =>
                                setOrderLines((prev) =>
                                  prev.map((p, i) => (i === idx ? { ...p, skuId: e.target.value } : p)),
                                )
                              }
                              className="min-h-11 flex-1 rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-semibold text-slate-900"
                            >
                              {catalog.map((c) => (
                                <option key={c.skuId} value={c.skuId}>
                                  {c.name} — {formatINR(c.customerUnitPrice)}
                                </option>
                              ))}
                            </select>
                            {orderLines.length > 1 && (
                              <button
                                type="button"
                                onClick={() => setOrderLines((prev) => prev.filter((_, i) => i !== idx))}
                                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-rose-200 bg-white text-rose-600 cursor-pointer"
                                aria-label="Remove item"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>

                          <div className="flex items-center justify-between gap-3">
                            <div className="inline-flex items-center rounded-xl border border-slate-300 bg-white">
                              <button
                                type="button"
                                onClick={() =>
                                  setOrderLines((prev) =>
                                    prev.map((p, i) => (i === idx ? { ...p, qty: Math.max(1, p.qty - 1) } : p)),
                                  )
                                }
                                className="flex h-11 w-11 items-center justify-center text-slate-700 active:bg-slate-100 rounded-l-xl cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="h-4 w-4" />
                              </button>
                              <input
                                type="number"
                                inputMode="numeric"
                                min={1}
                                max={999}
                                value={line.qty}
                                onChange={(e) =>
                                  setOrderLines((prev) =>
                                    prev.map((p, i) =>
                                      i === idx ? { ...p, qty: Math.max(1, Number(e.target.value || 1)) } : p,
                                    ),
                                  )
                                }
                                className="h-11 w-14 border-x border-slate-200 text-center text-base font-extrabold text-[var(--iocl-navy)]"
                                aria-label="Quantity"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setOrderLines((prev) =>
                                    prev.map((p, i) => (i === idx ? { ...p, qty: Math.min(999, p.qty + 1) } : p)),
                                  )
                                }
                                className="flex h-11 w-11 items-center justify-center text-slate-700 active:bg-slate-100 rounded-r-xl cursor-pointer"
                                aria-label="Increase quantity"
                              >
                                <Plus className="h-4 w-4" />
                              </button>
                            </div>
                            <div className="text-right">
                              <p className="text-[11px] text-slate-500">Line Total</p>
                              <p className="text-base font-extrabold text-[var(--iocl-navy)]">{formatINR(lineTotal)}</p>
                            </div>
                          </div>

                          {/* Per-Product Customer-Declared Site Cylinder Stock */}
                          <div className="rounded-lg border border-sky-200 bg-sky-50/70 p-2.5 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-1">
                              <p className="text-[11px] font-extrabold text-[var(--iocl-navy)]">
                                🛢️ At Your Site — {cat?.name || "This Product"}
                              </p>
                              {skuStock && (
                                <span className="rounded-full border border-sky-200 bg-white px-2 py-0.5 text-[10px] font-bold text-slate-700">
                                  Held: {skuStock.netHeld} ({skuStock.filledDelivered}F / {skuStock.emptyReturned}E)
                                </span>
                              )}
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label htmlFor={`cp-filled-qty-${idx}`} className="block text-[10.5px] font-bold text-slate-600 mb-1">
                                  Filled Cylinders You Have
                                </label>
                                <input
                                  id={`cp-filled-qty-${idx}`}
                                  type="number"
                                  inputMode="numeric"
                                  min={0}
                                  max={999}
                                  value={line.reportedFilledQty}
                                  onChange={(e) =>
                                    setOrderLines((prev) =>
                                      prev.map((p, i) => (i === idx ? { ...p, reportedFilledQty: e.target.value } : p)),
                                    )
                                  }
                                  placeholder="e.g. 4"
                                  className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-bold text-slate-900"
                                />
                              </div>
                              <div>
                                <label htmlFor={`cp-empty-qty-${idx}`} className="block text-[10.5px] font-bold text-slate-600 mb-1">
                                  Empty Cylinders You Have
                                </label>
                                <input
                                  id={`cp-empty-qty-${idx}`}
                                  type="number"
                                  inputMode="numeric"
                                  min={0}
                                  max={999}
                                  value={line.reportedEmptyQty}
                                  onChange={(e) =>
                                    setOrderLines((prev) =>
                                      prev.map((p, i) => (i === idx ? { ...p, reportedEmptyQty: e.target.value } : p)),
                                    )
                                  }
                                  placeholder="e.g. 6"
                                  className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-bold text-slate-900"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">
                        {orderMode === "CUSTOMER_PO" ? "Valid Until" : "Delivery Date"}
                      </label>
                      <input
                        type="date"
                        value={requestedDeliveryDate}
                        onChange={(e) => setRequestedDeliveryDate(e.target.value)}
                        className="min-h-11 w-full rounded-lg border border-slate-300 px-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Priority</label>
                      <select
                        value={orderPriority}
                        onChange={(e) => setOrderPriority(e.target.value as "NORMAL" | "HIGH" | "URGENT")}
                        className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
                      >
                        <option value="NORMAL">Normal</option>
                        <option value="HIGH">High</option>
                        <option value="URGENT">Urgent</option>
                      </select>
                    </div>
                  </div>

                  {orderMode === "REFILL_ORDER" &&
                    customerPOs.some((p) =>
                      ["ACTIVE", "PARTIAL", "PENDING_APPROVAL"].includes(p.status),
                    ) && (
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">
                          Link to Purchase Order (Optional)
                        </label>
                        <select
                          value={selectedPoId}
                          onChange={(e) => {
                            const id = e.target.value;
                            setSelectedPoId(id);
                            const po = customerPOs.find((p) => p.id === id);
                            if (po) {
                              setCustomerPoNumber(po.poNumber);
                            } else {
                              setCustomerPoNumber("");
                            }
                          }}
                          className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
                        >
                          <option value="">None / Enter manual PO #</option>
                          {customerPOs
                            .filter((p) =>
                              ["ACTIVE", "PARTIAL", "PENDING_APPROVAL"].includes(p.status),
                            )
                            .map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.poNumber} ({p.status.replaceAll("_", " ")})
                              </option>
                            ))}
                        </select>
                      </div>
                    )}

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Your PO # (Optional)</label>
                    <input
                      type="text"
                      value={customerPoNumber}
                      onChange={(e) => {
                        setCustomerPoNumber(e.target.value);
                        if (selectedPoId) setSelectedPoId("");
                      }}
                      placeholder="e.g. PO/2026/0142"
                      className="min-h-11 w-full rounded-lg border border-slate-300 px-3 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Delivery Instructions</label>
                    <textarea
                      rows={2}
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      placeholder="Gate timing, empty cylinders ready..."
                      className="w-full rounded-lg border border-slate-300 p-2.5 text-sm"
                    />
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-slate-100 px-3.5 py-3">
                    <span className="text-xs font-bold uppercase text-slate-600">Est. Total (Excl. GST)</span>
                    <span className="text-lg font-extrabold text-[var(--iocl-navy)]">
                      {formatINR(orderEstimatedTotal)}
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={submittingOrder}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--iocl-orange)] px-5 py-3 text-base font-extrabold text-white shadow-sm active:scale-[0.98] hover:bg-[var(--iocl-orange-dark)] disabled:opacity-60 cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    <span>
                      {submittingOrder
                        ? "Submitting..."
                        : orderMode === "CUSTOMER_PO"
                          ? "Submit Purchase Order"
                          : "Place Refill Order"}
                    </span>
                  </button>
                </form>
              </div>
            ) : (
              /* Full-Width Exclusive Order & PO List (List First!) */
              <div className="space-y-4">
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-base sm:text-lg font-extrabold text-[var(--iocl-navy)]">
                      Your Orders &amp; Purchase Orders
                    </h2>
                    <p className="text-xs text-slate-500">
                      {salesOrders.length} refill order(s) • {customerPOs.length} purchase order(s)
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setOrderMode("REFILL_ORDER");
                        setOrdersSubTab("new");
                      }}
                      className="inline-flex min-h-11 flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-xl bg-[var(--iocl-orange)] px-4 py-2.5 text-sm font-extrabold text-white shadow-xs active:scale-[0.98] hover:bg-[var(--iocl-orange-dark)] cursor-pointer"
                    >
                      <Flame className="h-4 w-4" />
                      <span>+ Book Cylinder</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOrderMode("CUSTOMER_PO");
                        setOrdersSubTab("new");
                      }}
                      className="inline-flex min-h-11 flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-xl bg-[var(--iocl-navy)] px-4 py-2.5 text-sm font-extrabold text-white shadow-xs active:scale-[0.98] hover:bg-[var(--iocl-navy-dark)] cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      <span>+ New PO</span>
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
                  <h3 className="text-sm sm:text-base font-extrabold text-[var(--iocl-navy)]">
                    Refill Orders ({salesOrders.length})
                  </h3>
                  {salesOrders.length === 0 ? (
                    <p className="text-xs sm:text-sm text-slate-500">No orders placed yet. Tap &ldquo;+ Book Cylinder&rdquo; above to place your first refill order.</p>
                  ) : (
                    <div className="grid gap-2.5 md:grid-cols-2">
                      {salesOrders.map((so) => (
                        <div key={so.id} className="rounded-xl border border-slate-200 p-3.5 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-sm font-extrabold text-[var(--iocl-navy)]">{so.orderNumber}</span>
                            <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${statusBadgeClass(so.orderStatus)}`}>
                              {so.orderStatus}
                            </span>
                          </div>
                          <p className="text-xs text-slate-700">
                            {so.items.map((i) => `${i.skuName} × ${i.qty}`).join(" • ")}
                          </p>
                          {(() => {
                            const perSku = so.items.filter(
                              (it) => it.customerReportedFilledQty !== undefined || it.customerReportedEmptyQty !== undefined,
                            );
                            if (perSku.length > 0) {
                              return (
                                <p className="text-[11px] font-semibold text-sky-700">
                                  Site stock: {perSku.map((it) => `${it.skuName}: ${it.customerReportedFilledQty ?? 0}F / ${it.customerReportedEmptyQty ?? 0}E`).join(" • ")}
                                </p>
                              );
                            }
                            if (so.customerReportedFilledQty !== undefined || so.customerReportedEmptyQty !== undefined) {
                              return (
                                <p className="text-[11px] font-semibold text-sky-700">
                                  Site stock at booking: {so.customerReportedFilledQty ?? 0} Filled • {so.customerReportedEmptyQty ?? 0} Empty
                                </p>
                              );
                            }
                            return null;
                          })()}
                          <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                            <span>{so.orderDate} • {so.totalCylinders} cyl</span>
                            <span className="text-sm font-extrabold text-slate-900">{formatINR(so.totalBeforeTax)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
                  <h3 className="text-sm sm:text-base font-extrabold text-[var(--iocl-navy)]">
                    Purchase Orders ({customerPOs.length})
                  </h3>
                  {customerPOs.length === 0 ? (
                    <p className="text-xs sm:text-sm text-slate-500">No Purchase Orders yet.</p>
                  ) : (
                    <div className="grid gap-2.5 md:grid-cols-2">
                      {customerPOs.map((po) => (
                        <div key={po.id} className="rounded-xl border border-slate-200 p-3.5 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-sm font-extrabold text-[var(--iocl-navy)]">{po.poNumber}</span>
                            <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${statusBadgeClass(po.status)}`}>
                              {po.status}
                            </span>
                          </div>
                          {po.items.map((it, i) => (
                            <div key={i} className="flex items-center justify-between text-xs text-slate-700">
                              <span className="truncate pr-2">{it.skuName}</span>
                              <span className="shrink-0">
                                <strong>{it.deliveredQty}</strong>/{it.orderedQty} del
                              </span>
                            </div>
                          ))}
                          {(() => {
                            const perSku = po.items.filter(
                              (it) => it.customerReportedFilledQty !== undefined || it.customerReportedEmptyQty !== undefined,
                            );
                            if (perSku.length > 0) {
                              return (
                                <p className="text-[11px] font-semibold text-sky-700">
                                  Site stock: {perSku.map((it) => `${it.skuName}: ${it.customerReportedFilledQty ?? 0}F / ${it.customerReportedEmptyQty ?? 0}E`).join(" • ")}
                                </p>
                              );
                            }
                            if (po.customerReportedFilledQty !== undefined || po.customerReportedEmptyQty !== undefined) {
                              return (
                                <p className="text-[11px] font-semibold text-sky-700">
                                  Site stock at booking: {po.customerReportedFilledQty ?? 0} Filled • {po.customerReportedEmptyQty ?? 0} Empty
                                </p>
                              );
                            }
                            return null;
                          })()}
                          <div className="flex justify-between border-t border-slate-100 pt-2 text-xs">
                            <span className="text-slate-500">Total: <strong>{formatINR(po.totalPoValue)}</strong></span>
                            <span className="font-bold text-emerald-700">Rem: {formatINR(po.remainingValue)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 3: INVOICES, DELIVERY ACKS & EVIDENCES ================= */}
        {activeTab === "invoices" && (
          <div className="space-y-3.5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-[var(--iocl-navy)]">
                  Invoices &amp; Delivery Evidences
                </h2>
                <p className="text-xs text-slate-500">Download GST Tax Invoices, Signed Delivery Acknowledgements, and POD photos.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPayInvoiceNumber("");
                  setPayAmount(kpis.outstandingBalance > 0 ? String(kpis.outstandingBalance) : "");
                  setPayModalOpen(true);
                }}
                className="inline-flex min-h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-xs active:scale-[0.98] hover:bg-emerald-700 cursor-pointer"
              >
                <CreditCard className="h-4 w-4" />
                <span>Report Payment (UPI / NEFT)</span>
              </button>
            </div>

            {/* Sub-Tab Switcher: Invoices vs Delivery Acknowledgements & Evidences */}
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-200/80 p-1 sm:max-w-md">
              <button
                type="button"
                onClick={() => setBillsSubTab("invoices")}
                className={`min-h-10 rounded-lg text-xs font-extrabold cursor-pointer ${
                  billsSubTab === "invoices" ? "bg-white text-[var(--iocl-navy)] shadow-xs" : "text-slate-600"
                }`}
              >
                GST Invoices ({invoices.length})
              </button>
              <button
                type="button"
                onClick={() => setBillsSubTab("evidences")}
                className={`min-h-10 rounded-lg text-xs font-extrabold cursor-pointer ${
                  billsSubTab === "evidences" ? "bg-white text-[var(--iocl-navy)] shadow-xs" : "text-slate-600"
                }`}
              >
                Delivery Acks &amp; POD ({evidences.length})
              </button>
            </div>

            {billsSubTab === "evidences" ? (
              evidences.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
                  No delivery acknowledgements or POD photos uploaded yet.
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {evidences.map((ev) => (
                    <div key={ev.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-mono text-sm font-extrabold text-[var(--iocl-navy)]">{ev.doNumber}</p>
                          <p className="text-[11px] text-slate-500">
                            {ev.date} • {ev.orderNumber}
                            {ev.invoiceNumber ? ` • ${ev.invoiceNumber}` : ""}
                          </p>
                        </div>
                        {ev.recipientName && (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                            Rec: {ev.recipientName}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-700">{ev.skuSummary}</p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {ev.signedInvoiceAckPhotoDataUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewPhoto({
                                title: `${ev.doNumber} — Signed Delivery Acknowledgement`,
                                url: ev.signedInvoiceAckPhotoDataUrl || "",
                              })
                            }
                            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 text-xs font-bold text-emerald-800 cursor-pointer"
                          >
                            <ImageIcon className="h-4 w-4" />
                            <span>Signed Ack</span>
                          </button>
                        )}
                        {ev.podPhotoDataUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewPhoto({
                                title: `${ev.doNumber} — Delivery POD Photo`,
                                url: ev.podPhotoDataUrl || "",
                              })
                            }
                            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 text-xs font-bold text-sky-800 cursor-pointer"
                          >
                            <ImageIcon className="h-4 w-4" />
                            <span>POD Photo</span>
                          </button>
                        )}
                        {ev.signatureDataUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewPhoto({
                                title: `${ev.doNumber} — Recipient Signature`,
                                url: ev.signatureDataUrl || "",
                              })
                            }
                            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-purple-200 bg-purple-50 px-3 text-xs font-bold text-purple-800 cursor-pointer"
                          >
                            <ImageIcon className="h-4 w-4" />
                            <span>Signature</span>
                          </button>
                        )}
                        {ev.invoiceId && (
                          <a
                            href={`${API_BASE}/api/v1/customer-portal/invoices/${ev.invoiceId}/pdf?token=${encodeURIComponent(token)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-[var(--iocl-navy)]"
                          >
                            <Download className="h-4 w-4" />
                            <span>GST PDF</span>
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : invoices.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
                No invoices generated yet.
              </div>
            ) : (
              <>
                {/* Mobile-First Stacked Invoice Cards (< md) */}
                <div className="space-y-3 md:hidden">
                  {invoices.map((inv) => (
                    <div key={inv.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-mono text-sm font-extrabold text-[var(--iocl-navy)]">{inv.invoiceNumber}</p>
                          <p className="text-xs text-slate-500">
                            {inv.invoiceDate} {inv.doNumber ? `• ${inv.doNumber}` : ""}
                          </p>
                        </div>
                        <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusBadgeClass(inv.paymentStatus)}`}>
                          {inv.paymentStatus}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-2.5 text-xs">
                        <div>
                          <span className="text-slate-500 block">Invoice Total</span>
                          <span className="text-sm font-extrabold text-slate-900">{formatINR(inv.totalAmount)}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-slate-500 block">Balance Due</span>
                          <span className={`text-sm font-extrabold ${inv.balanceDue > 0 ? "text-rose-600" : "text-emerald-600"}`}>
                            {formatINR(inv.balanceDue)}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <a
                          href={`${API_BASE}/api/v1/customer-portal/invoices/${inv.id}/pdf?token=${encodeURIComponent(token)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-[var(--iocl-navy)] active:bg-slate-50"
                        >
                          <Download className="h-4 w-4" />
                          <span>GST PDF</span>
                        </a>
                        {inv.balanceDue > 0 ? (
                          <button
                            type="button"
                            onClick={() => {
                              setPayInvoiceNumber(inv.invoiceNumber);
                              setPayAmount(String(inv.balanceDue));
                              setPayModalOpen(true);
                            }}
                            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white active:scale-[0.98] cursor-pointer"
                          >
                            <CreditCard className="h-4 w-4" />
                            <span>Pay / UTR</span>
                          </button>
                        ) : (inv.signedInvoiceAckPhotoDataUrl || inv.podPhotoDataUrl) ? (
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewPhoto({
                                title: `${inv.invoiceNumber} — Delivery Proof`,
                                url: inv.signedInvoiceAckPhotoDataUrl || inv.podPhotoDataUrl || "",
                              })
                            }
                            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 text-xs font-bold text-sky-700 cursor-pointer"
                          >
                            <ImageIcon className="h-4 w-4" />
                            <span>View POD</span>
                          </button>
                        ) : (
                          <div className="inline-flex min-h-11 items-center justify-center rounded-xl bg-emerald-50 text-xs font-bold text-emerald-700">
                            Settled
                          </div>
                        )}
                      </div>

                      {inv.balanceDue > 0 && (inv.signedInvoiceAckPhotoDataUrl || inv.podPhotoDataUrl) && (
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewPhoto({
                              title: `${inv.invoiceNumber} — Delivery Proof`,
                              url: inv.signedInvoiceAckPhotoDataUrl || inv.podPhotoDataUrl || "",
                            })
                          }
                          className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 text-xs font-bold text-sky-700 cursor-pointer"
                        >
                          <ImageIcon className="h-4 w-4" />
                          <span>View Signed Delivery Proof (POD)</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {/* Desktop Table (md+) */}
                <div className="hidden md:block rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs overflow-x-auto">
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
                            <div className="inline-flex items-center justify-end gap-1.5">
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
                                  className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-xs font-bold text-sky-700 cursor-pointer"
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
                                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white cursor-pointer"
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
              </>
            )}
          </div>
        )}

        {/* ================= TAB 4: LEDGER & CYLINDER STOCK ================= */}
        {activeTab === "ledger" && (
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-200/80 p-1 sm:max-w-md">
              <button
                type="button"
                onClick={() => setLedgerView("financial")}
                className={`min-h-10 rounded-lg text-xs font-extrabold cursor-pointer ${
                  ledgerView === "financial" ? "bg-white text-[var(--iocl-navy)] shadow-xs" : "text-slate-600"
                }`}
              >
                Khata / Ledger ({financialEntries.length})
              </button>
              <button
                type="button"
                onClick={() => setLedgerView("cylinders")}
                className={`min-h-10 rounded-lg text-xs font-extrabold cursor-pointer ${
                  ledgerView === "cylinders" ? "bg-white text-[var(--iocl-navy)] shadow-xs" : "text-slate-600"
                }`}
              >
                Cylinders ({cylinderEntries.length})
              </button>
            </div>

            {ledgerView === "financial" ? (
              <>
                {/* Mobile Stacked Khata Cards */}
                <div className="space-y-2.5 md:hidden">
                  {financialEntries.length === 0 ? (
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
                      No ledger entries yet.
                    </div>
                  ) : (
                    financialEntries.map((e) => (
                      <div key={e.id} className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-extrabold text-[var(--iocl-navy)]">{e.reference}</span>
                          <span className="text-[11px] text-slate-500">{e.date}</span>
                        </div>
                        <p className="text-xs text-slate-700">{e.description}</p>
                        <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-xs">
                          <span>
                            {e.debit > 0 ? (
                              <strong className="text-rose-600">Dr {formatINR(e.debit)}</strong>
                            ) : (
                              <strong className="text-emerald-600">Cr {formatINR(e.credit)}</strong>
                            )}
                          </span>
                          <span className="text-slate-600">
                            Bal: <strong className="text-slate-900">{formatINR(e.runningBalance)}</strong>
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs overflow-x-auto">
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
                      {financialEntries.map((e) => (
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
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <>
                {/* Mobile Stacked Cylinder Cards */}
                <div className="space-y-2.5 md:hidden">
                  {cylinderEntries.length === 0 ? (
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
                      No cylinder deliveries yet.
                    </div>
                  ) : (
                    cylinderEntries.map((c) => (
                      <div key={c.id} className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-extrabold text-[var(--iocl-navy)]">{c.doNumber}</span>
                          <span className="text-[11px] text-slate-500">{c.date}</span>
                        </div>
                        <p className="text-xs text-slate-700">{c.skuSummary}</p>
                        <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2 text-center text-xs">
                          <div>
                            <span className="block text-[10px] text-slate-500">Filled</span>
                            <strong className="text-sky-700">+{c.filledDelivered}</strong>
                          </div>
                          <div>
                            <span className="block text-[10px] text-slate-500">Empties</span>
                            <strong className="text-emerald-700">-{c.emptyReturned}</strong>
                          </div>
                          <div>
                            <span className="block text-[10px] text-slate-500">Held Bal</span>
                            <strong className="text-slate-900">{c.runningHeldBalance}</strong>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs overflow-x-auto">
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
                      {cylinderEntries.map((c) => (
                        <tr key={c.id}>
                          <td className="py-2.5 pr-4 text-slate-600">{c.date}</td>
                          <td className="py-2.5 pr-4 font-mono text-xs font-bold text-[var(--iocl-navy)]">{c.doNumber}</td>
                          <td className="py-2.5 pr-4 text-xs text-slate-700">{c.skuSummary}</td>
                          <td className="py-2.5 pr-4 text-right font-bold text-sky-700">+{c.filledDelivered}</td>
                          <td className="py-2.5 pr-4 text-right font-bold text-emerald-700">-{c.emptyReturned}</td>
                          <td className="py-2.5 text-right font-extrabold text-slate-900">{c.runningHeldBalance}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        {/* ================= TAB 5: SUPPORT & MESSAGES ================= */}
        {activeTab === "messages" && (
          <div className="space-y-4">
            {/* Direct Help Phone Numbers (1-Tap Call) */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm sm:text-base font-extrabold text-[var(--iocl-navy)]">
                    📞 Direct Help &amp; Support Numbers
                  </h2>
                  <p className="text-xs text-slate-500">Tap any number below to call directly from your phone.</p>
                </div>
                <a
                  href={`tel:${overview.supportContacts?.emergencyHelpline || AGENCY.emergencyHelpline}`}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2 text-xs font-extrabold text-white shadow-xs active:scale-95 hover:bg-rose-700"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>Emergency 1906</span>
                </a>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-3">
                {[
                  {
                    key: "business",
                    title: "💼 Business Queries",
                    contact: overview.supportContacts?.businessQuery || {
                      name: "Srinivas (Agency Owner)",
                      roleLabel: "Agency Owner",
                      phone: AGENCY.phone,
                    },
                    accent: "border-indigo-200 bg-indigo-50/60 text-indigo-900",
                    btn: "bg-[var(--iocl-navy)] text-white",
                  },
                  {
                    key: "order",
                    title: "📦 Order Queries",
                    contact: overview.supportContacts?.orderQuery || {
                      name: "Agency Manager",
                      roleLabel: "Agency Manager",
                      phone: AGENCY.phone,
                    },
                    accent: "border-amber-200 bg-amber-50/70 text-amber-950",
                    btn: "bg-[var(--iocl-orange)] text-white",
                  },
                  {
                    key: "leakage",
                    title: "🚨 Leakage / Delivery Queries",
                    contact: overview.supportContacts?.leakageQuery || {
                      name: "Dispatch Desk",
                      roleLabel: "Dispatch Contact",
                      phone: AGENCY.phone,
                    },
                    accent: "border-rose-200 bg-rose-50/70 text-rose-950",
                    btn: "bg-rose-600 text-white",
                  },
                ].map((item) => {
                  const cleanTel = item.contact.phone.replace(/[^0-9+]/g, "");
                  return (
                    <div
                      key={item.key}
                      className={`rounded-xl border p-3 flex flex-col justify-between gap-2.5 ${item.accent}`}
                    >
                      <div>
                        <p className="text-xs font-extrabold">{item.title}</p>
                        <p className="text-sm font-bold text-slate-900 mt-0.5">{item.contact.name}</p>
                        <p className="text-[11px] text-slate-600">{item.contact.roleLabel}</p>
                      </div>
                      <a
                        href={`tel:${cleanTel}`}
                        className={`inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-extrabold shadow-2xs active:scale-[0.98] ${item.btn}`}
                      >
                        <Phone className="h-3.5 w-3.5" />
                        <span>{item.contact.phone}</span>
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-200/80 p-1 lg:hidden">
              <button
                type="button"
                onClick={() => setMsgSubTab("inbox")}
                className={`min-h-10 rounded-lg text-xs font-extrabold cursor-pointer ${
                  msgSubTab === "inbox" ? "bg-white text-[var(--iocl-navy)] shadow-xs" : "text-slate-600"
                }`}
              >
                Messages ({communications.length})
              </button>
              <button
                type="button"
                onClick={() => setMsgSubTab("new")}
                className={`min-h-10 rounded-lg text-xs font-extrabold cursor-pointer ${
                  msgSubTab === "new" ? "bg-white text-[var(--iocl-navy)] shadow-xs" : "text-slate-600"
                }`}
              >
                + Raise Ticket
              </button>
            </div>

            <div className="grid gap-5 lg:grid-cols-12">
              <div className={`${msgSubTab === "new" ? "block" : "hidden"} lg:block lg:col-span-5`}>
                <form
                  onSubmit={handleSendSupportMessage}
                  className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-3.5"
                >
                  <h2 className="text-base font-extrabold text-[var(--iocl-navy)]">Message Agency Desk</h2>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Category</label>
                    <select
                      value={msgCategory}
                      onChange={(e) => setMsgCategory(e.target.value as "GENERAL_NOTE" | "BILLING_DISPUTE" | "COMPLAINT")}
                      className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    >
                      <option value="GENERAL_NOTE">Delivery / General Request</option>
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
                      placeholder="e.g. Early morning delivery request"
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
                      placeholder="Write your message..."
                      className="w-full rounded-lg border border-slate-300 p-2.5 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submittingMsg}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--iocl-navy)] px-4 text-sm font-extrabold text-white active:scale-[0.98] disabled:opacity-60 cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    <span>{submittingMsg ? "Sending..." : "Send Message"}</span>
                  </button>
                </form>
              </div>

              <div className={`${msgSubTab === "inbox" ? "block" : "hidden"} lg:block lg:col-span-7`}>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-3">
                  <h2 className="text-sm sm:text-base font-extrabold text-[var(--iocl-navy)]">
                    Messages &amp; Alerts ({communications.length})
                  </h2>
                  {communications.length === 0 ? (
                    <p className="text-xs sm:text-sm text-slate-500">No messages yet.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {communications.map((m) => (
                        <div key={m.id} className="rounded-xl border border-slate-200 p-3.5 space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs sm:text-sm font-bold text-[var(--iocl-navy)]">
                              {m.subject || m.eventType}
                            </span>
                            <span className="shrink-0 text-[10px] text-slate-500">
                              {new Date(m.createdAt).toLocaleString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                          <p className="text-xs text-slate-700 whitespace-pre-wrap">{m.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MOBILE STICKY BOTTOM APP NAVIGATION BAR (< md) */}
      <nav
        aria-label="Customer Portal Navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(15,23,42,0.08)]"
      >
        <div className="grid grid-cols-5">
          {navTabs.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`relative flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                  active ? "text-[var(--iocl-orange-dark)]" : "text-slate-500"
                }`}
              >
                {active && (
                  <span className="absolute top-0 inset-x-3 h-0.5 rounded-full bg-[var(--iocl-orange)]" />
                )}
                <div className="relative">
                  <t.icon className="h-5 w-5" />
                  {t.badge ? (
                    <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[9px] font-extrabold text-white">
                      {t.badge}
                    </span>
                  ) : null}
                </div>
                <span className="truncate">{t.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile Bottom-Sheet Payment Modal */}
      {payModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/55 sm:p-4 backdrop-blur-xs">
          <form
            onSubmit={handleReportPayment}
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white p-5 sm:p-6 shadow-2xl space-y-3.5 max-h-[92dvh] overflow-y-auto"
          >
            <div className="mx-auto mb-1 h-1.5 w-12 rounded-full bg-slate-200 sm:hidden" />
            <div className="flex items-center justify-between">
              <h3 className="text-base sm:text-lg font-extrabold text-[var(--iocl-navy)]">Report UPI / NEFT Payment</h3>
              <button type="button" onClick={() => setPayModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Amount (₹)</label>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  required
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="min-h-12 w-full rounded-xl border border-slate-300 px-3 text-base font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Mode</label>
                <select
                  value={payMode}
                  onChange={(e) => setPayMode(e.target.value as "UPI" | "NEFT" | "RTGS" | "IMPS" | "CHEQUE")}
                  className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold"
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
                className="min-h-12 w-full rounded-xl border border-slate-300 px-3 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Invoice # (Optional)</label>
              <input
                type="text"
                value={payInvoiceNumber}
                onChange={(e) => setPayInvoiceNumber(e.target.value)}
                placeholder="e.g. SINV-2026-00001"
                className="min-h-12 w-full rounded-xl border border-slate-300 px-3 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Notes</label>
              <input
                type="text"
                value={payNotes}
                onChange={(e) => setPayNotes(e.target.value)}
                placeholder="Bank name / remarks"
                className="min-h-12 w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPayModalOpen(false)}
                className="min-h-12 rounded-xl border border-slate-300 px-4 text-sm font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingPay}
                className="min-h-12 flex-1 rounded-xl bg-emerald-600 px-5 text-sm font-extrabold text-white active:scale-[0.98] disabled:opacity-60 cursor-pointer"
              >
                {submittingPay ? "Submitting..." : "Submit Proof"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Cylinder & Delivery Notifications Bottom-Sheet Drawer */}
      {notifDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/55 sm:p-4 backdrop-blur-xs"
          onClick={() => setNotifDrawerOpen(false)}
        >
          <div
            className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl bg-white p-5 shadow-2xl space-y-3 max-h-[85dvh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-0.5 h-1.5 w-12 rounded-full bg-slate-200 sm:hidden" />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-[var(--iocl-orange)]" />
                <h3 className="text-base font-extrabold text-[var(--iocl-navy)]">
                  Cylinder &amp; Delivery Notifications ({communications.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setNotifDrawerOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Close notifications"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-y-auto space-y-2.5 pr-0.5">
              {communications.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">
                  No cylinder or delivery notifications yet.
                </p>
              ) : (
                communications.map((n) => {
                  const et = String(n.eventType || "");
                  const badge =
                    et === "OUT_FOR_DELIVERY"
                      ? { label: "🚚 Out for Delivery", cls: "bg-sky-50 text-sky-800 border-sky-200" }
                      : et === "APPROACHING_NEXT_STOP"
                        ? { label: "📍 Arriving Soon", cls: "bg-amber-50 text-amber-800 border-amber-200" }
                        : et === "DELIVERED"
                          ? { label: "✅ Delivered", cls: "bg-emerald-50 text-emerald-800 border-emerald-200" }
                          : et === "PAYMENT_RECEIPT"
                            ? { label: "🧾 Payment", cls: "bg-emerald-50 text-emerald-800 border-emerald-200" }
                            : et === "PAYMENT_DUE_REMINDER"
                              ? { label: "⏰ Due Reminder", cls: "bg-rose-50 text-rose-800 border-rose-200" }
                              : { label: "📦 Update", cls: "bg-slate-100 text-slate-700 border-slate-200" };
                  return (
                    <div key={n.id} className="rounded-xl border border-slate-200 p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${badge.cls}`}>
                          {badge.label}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {new Date(n.createdAt).toLocaleString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      {n.subject && <p className="text-xs sm:text-sm font-extrabold text-[var(--iocl-navy)]">{n.subject}</p>}
                      <p className="text-xs text-slate-700 whitespace-pre-wrap">{n.message}</p>
                      {n.referenceNumber && (
                        <p className="text-[11px] font-mono text-slate-500">Ref: {n.referenceNumber}</p>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* POD / Signed Invoice Photo Preview Modal */}
      {previewPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-3 sm:p-4 backdrop-blur-xs"
          onClick={() => setPreviewPhoto(null)}
        >
          <div
            className="max-w-2xl w-full rounded-2xl bg-white p-3.5 sm:p-4 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs sm:text-sm font-extrabold text-[var(--iocl-navy)] truncate">{previewPhoto.title}</h3>
              <button type="button" onClick={() => setPreviewPhoto(null)} className="p-1 text-slate-500 hover:text-slate-900">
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
