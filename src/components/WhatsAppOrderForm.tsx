"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, Copy, MessageCircle, AlertCircle, Minus, Plus, UserCheck, Sparkles } from "lucide-react";
import { AGENCY } from "@/data/agency";
import { useFormAriaSync } from "@/lib/form-a11y";

const API_BASE = (
  process.env.NEXT_PUBLIC_GASONE_API_URL || "https://api-uat.gasone360.nistta.com"
).replace(/\/+$/, "");

const TOKEN_STORAGE_KEY = "tigas_customer_portal_token";

interface PortalOverviewQuick {
  customer?: {
    codename?: string;
    legalName?: string;
    phone?: string;
    gstin?: string;
    address?: string;
    segment?: string;
  };
  lastOrder?: {
    orderNumber?: string;
    customerPoNumber?: string;
    items?: Array<{ skuName: string; qty: number }>;
  } | null;
  catalog?: Array<{ name: string; customerUnitPrice: number }>;
}

const CUSTOMER_TYPES = [
  "Hotel / Restaurant",
  "Factory / Industrial",
  "Catering / Event",
  "Hostel / Canteen",
] as const;

const CYLINDER_OPTIONS = [
  "Indane 19 kg Commercial",
  "Indane XTRA TEJ (19 kg / 47.5 kg)",
  "Indane 47.5 kg Industrial (LOT / VOT)",
  "Indane NANOCUT (Metal Cutting)",
  "Indane JUMBO (425 kg) / Bulk",
  "Chhotu 5 kg FTL / Composite 10 kg",
] as const;

export function WhatsAppOrderForm({
  initialCylinder,
}: {
  initialCylinder?: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  useFormAriaSync(formRef);

  const matchedCylinder =
    CYLINDER_OPTIONS.find((opt) =>
      initialCylinder ? opt.toLowerCase().includes(initialCylinder.toLowerCase()) : false
    ) ?? CYLINDER_OPTIONS[0];

  const [customerType, setCustomerType] = useState<string>(CUSTOMER_TYPES[0]);
  const [cylinder, setCylinder] = useState<string>(matchedCylinder);

  // Read ?cylinder= on the client so static export builds cleanly
  useEffect(() => {
    if (initialCylinder || typeof window === "undefined") return;
    const param = new URLSearchParams(window.location.search).get("cylinder");
    if (!param) return;
    const found = CYLINDER_OPTIONS.find((opt) =>
      opt.toLowerCase().includes(param.toLowerCase())
    );
    if (found) setCylinder(found);
  }, [initialCylinder]);
  const [quantity, setQuantity] = useState<string>("2");
  const [businessName, setBusinessName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [area, setArea] = useState<string>("Kattedan Industrial Area");
  const [consumerId, setConsumerId] = useState<string>("");
  const [poNumber, setPoNumber] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [loggedInCustomer, setLoggedInCustomer] = useState<{
    legalName: string;
    codename: string;
    gstin?: string;
    lastOrderNumber?: string;
  } | null>(null);

  // Auto-prefill all fields if customer is already logged into /portal
  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem(TOKEN_STORAGE_KEY) : null;
    if (!token) return;

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/v1/customer-portal/overview`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as PortalOverviewQuick;
        const c = data.customer;
        if (!c || cancelled) return;

        const legalName = c.legalName || c.codename || "";
        setLoggedInCustomer({
          legalName,
          codename: c.codename || "",
          gstin: c.gstin || undefined,
          lastOrderNumber: data.lastOrder?.orderNumber,
        });

        if (legalName) setBusinessName((prev) => prev || legalName);
        if (c.phone) setPhone((prev) => prev || c.phone || "");
        if (c.codename) setConsumerId((prev) => prev || c.codename || "");
        if (c.address && c.address.trim()) setArea(c.address.trim());

        // Smart-infer category from legal name / segment
        const lowerName = legalName.toLowerCase();
        if (
          lowerName.includes("ltd") ||
          lowerName.includes("industr") ||
          lowerName.includes("poly") ||
          lowerName.includes("factory") ||
          lowerName.includes("works") ||
          lowerName.includes("pharma") ||
          lowerName.includes("mfg")
        ) {
          setCustomerType("Factory / Industrial");
        } else if (lowerName.includes("cater")) {
          setCustomerType("Catering / Event");
        } else if (lowerName.includes("hostel") || lowerName.includes("canteen") || lowerName.includes("hospital")) {
          setCustomerType("Hostel / Canteen");
        } else {
          setCustomerType("Hotel / Restaurant");
        }

        // Prefill cylinder & quantity from last order (or catalog) unless URL specified a cylinder
        const lastItem = data.lastOrder?.items?.[0];
        if (lastItem) {
          if (lastItem.qty > 0) setQuantity(String(lastItem.qty));
          if (!initialCylinder) {
            const skuLower = lastItem.skuName.toLowerCase();
            const matched =
              CYLINDER_OPTIONS.find((opt) => {
                if (skuLower.includes("47.5") || skuLower.includes("47")) return opt.includes("47.5");
                if (skuLower.includes("xtra") || skuLower.includes("tej")) return opt.includes("XTRA TEJ");
                if (skuLower.includes("nano")) return opt.includes("NANOCUT");
                if (skuLower.includes("425") || skuLower.includes("jumbo")) return opt.includes("425");
                if (skuLower.includes("5kg") || skuLower.includes("5 kg") || skuLower.includes("chhotu")) return opt.includes("Chhotu");
                if (skuLower.includes("19")) return opt.includes("19 kg Commercial");
                return false;
              }) || lastItem.skuName;
            setCylinder(matched);
          }
        }
      } catch {
        // Silently ignore if offline or expired
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [initialCylinder]);

  const orderMessage = useMemo(() => {
    const lines = [
      `*Indane Commercial PO / Refill Order*`,
      `Agency: ${AGENCY.name}`,
      `----------------------------`,
      `Customer Type: ${customerType}`,
      `Cylinder: ${cylinder}`,
      `Quantity: ${quantity || "1"}`,
      `Business / Unit: ${businessName || "[Business Name]"}`,
      `Contact Phone: ${phone || "[Phone Number]"}`,
      `Delivery Area: ${area || "Kattedan"}`,
    ];
    if (consumerId.trim()) lines.push(`Customer Code / ID: ${consumerId.trim()}`);
    if (loggedInCustomer?.gstin) lines.push(`GSTIN: ${loggedInCustomer.gstin}`);
    if (poNumber.trim()) lines.push(`PO Number: ${poNumber.trim()}`);
    if (notes.trim()) lines.push(`Notes: ${notes.trim()}`);
    return lines.join("\n");
  }, [area, businessName, consumerId, customerType, cylinder, loggedInCustomer?.gstin, notes, phone, poNumber, quantity]);

  const openWhatsAppNow = () => {
    const url = `https://wa.me/${AGENCY.whatsappNumber}?text=${encodeURIComponent(
      orderMessage
    )}`;
    setStatusMessage("Opening WhatsApp with your formatted PO / refill order.");
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = formRef.current;
    if (!form) return;

    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector<HTMLElement>(":invalid");
      firstInvalid?.focus();
      setStatusMessage("Please fix the highlighted fields before sending.");
      return;
    }

    openWhatsAppNow();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(orderMessage);
      setCopied(true);
      setStatusMessage("Order message copied to clipboard.");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setStatusMessage("Could not copy automatically. Please copy from the preview.");
    }
  };

  return (
    <div className="space-y-5">
      {/* 1-CLICK SEND PO BANNER WHEN LOGGED IN AS CUSTOMER */}
      {loggedInCustomer ? (
        <div className="rounded-2xl border-2 border-emerald-300 bg-gradient-to-r from-emerald-50 via-white to-green-50 p-4 sm:p-5 shadow-sm">
          <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1 min-w-0">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800">
                <UserCheck className="h-3.5 w-3.5" />
                <span>Auto-Prefilled from Your Account ({loggedInCustomer.codename})</span>
              </div>
              <h2 className="text-base sm:text-lg font-extrabold text-[var(--iocl-navy)] truncate">
                {businessName || loggedInCustomer.legalName}
              </h2>
              <p className="text-xs sm:text-sm text-slate-700">
                <strong>{quantity || "1"} × {cylinder}</strong> • {area}
                {loggedInCustomer.lastOrderNumber ? ` (from ${loggedInCustomer.lastOrderNumber})` : ""}
              </p>
              <p className="text-[11px] text-slate-500">
                Tap below to send immediately on WhatsApp, or edit any detail below to overwrite.
              </p>
            </div>
            <button
              type="button"
              onClick={openWhatsAppNow}
              className="inline-flex min-h-12 w-full sm:w-auto shrink-0 items-center justify-center gap-2 rounded-xl bg-[#15803d] px-5 py-3 text-sm sm:text-base font-extrabold text-white shadow-md active:scale-[0.98] hover:bg-[#166534] transition cursor-pointer"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              <span>1-Click Send PO on WhatsApp</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs sm:text-sm">
          <div className="flex items-center gap-2 text-slate-700">
            <Sparkles className="h-4 w-4 shrink-0 text-[var(--iocl-orange)]" />
            <span>Existing customer? Sign in once to auto-fill all order details for 1-click WhatsApp PO.</span>
          </div>
          <Link
            href="/portal"
            className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[var(--iocl-navy)] px-3.5 py-2 text-xs font-bold text-white hover:bg-[var(--iocl-navy-dark)]"
          >
            Customer Login
          </Link>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        aria-labelledby="wa-form-heading"
        className="lg:col-span-7 space-y-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-8"
      >
        <h2 id="wa-form-heading" className="text-xl font-extrabold text-[var(--iocl-navy)]">
          1. Build Your Refill Order
        </h2>

        {/* Customer Type */}
        <fieldset className="space-y-2.5">
          <legend className="text-sm font-bold text-slate-800">
            Customer Category
          </legend>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {CUSTOMER_TYPES.map((type) => (
              <label
                key={type}
                className={`flex min-h-12 cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  customerType === type
                    ? "border-[var(--iocl-navy)] bg-[var(--iocl-navy)]/5 text-[var(--iocl-navy)] font-semibold"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <input
                  type="radio"
                  name="customerType"
                  value={type}
                  checked={customerType === type}
                  onChange={() => setCustomerType(type)}
                  className="h-4 w-4 accent-[var(--iocl-orange)]"
                />
                <span>{type}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* Cylinder Type */}
        <fieldset className="space-y-2.5">
          <legend className="text-sm font-bold text-slate-800">
            Select Cylinder Type
          </legend>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {CYLINDER_OPTIONS.map((opt) => (
              <label
                key={opt}
                className={`flex min-h-12 cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  cylinder === opt
                    ? "border-[var(--iocl-orange)] bg-orange-50 text-[var(--iocl-navy)] font-semibold"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <input
                  type="radio"
                  name="cylinder"
                  value={opt}
                  checked={cylinder === opt}
                  onChange={() => setCylinder(opt)}
                  className="h-4 w-4 accent-[var(--iocl-orange)]"
                />
                <span>{opt}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="wa-quantity" className="block text-sm font-bold text-slate-800 mb-1">
              Quantity (Cylinders) <span aria-hidden="true" className="text-red-600">*</span>
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setQuantity(String(Math.max(1, (parseInt(quantity, 10) || 1) - 1)))}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-slate-700 active:bg-slate-200 cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                id="wa-quantity"
                name="quantity"
                type="text"
                inputMode="numeric"
                pattern="[1-9][0-9]*"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                data-error="wa-quantity-error"
                className="form-control text-center font-extrabold"
                enterKeyHint="next"
              />
              <button
                type="button"
                onClick={() => setQuantity(String(Math.min(999, (parseInt(quantity, 10) || 0) + 1)))}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-slate-700 active:bg-slate-200 cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div id="wa-quantity-error" className="field-error">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Enter a valid quantity (1 or more).</span>
            </div>
          </div>

          <div>
            <label htmlFor="wa-phone" className="block text-sm font-bold text-slate-800 mb-1">
              Contact Mobile Number <span aria-hidden="true" className="text-red-600">*</span>
            </label>
            <input
              id="wa-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              required
              pattern="[0-9+\-\s]{10,15}"
              placeholder="e.g. 98480 12345"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              data-error="wa-phone-error"
              className="form-control"
              enterKeyHint="next"
            />
            <div id="wa-phone-error" className="field-error">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Enter a valid 10-digit mobile number.</span>
            </div>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="wa-business" className="block text-sm font-bold text-slate-800 mb-1">
              Business / Factory / Hotel Name <span aria-hidden="true" className="text-red-600">*</span>
            </label>
            <input
              id="wa-business"
              name="businessName"
              type="text"
              autoComplete="organization"
              required
              minLength={2}
              placeholder="e.g. Sri Sai Foods Pvt Ltd"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              data-error="wa-business-error"
              className="form-control"
              enterKeyHint="next"
            />
            <div id="wa-business-error" className="field-error">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Please enter your business or unit name.</span>
            </div>
          </div>

          <div>
            <label htmlFor="wa-area" className="block text-sm font-bold text-slate-800 mb-1">
              Delivery Area / Zone <span aria-hidden="true" className="text-red-600">*</span>
            </label>
            <input
              id="wa-area"
              name="area"
              type="text"
              list="hyderabad-zones"
              required
              value={area}
              onChange={(e) => setArea(e.target.value)}
              data-error="wa-area-error"
              className="form-control"
              enterKeyHint="next"
            />
            <div id="wa-area-error" className="field-error">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Enter your delivery locality in Hyderabad.</span>
            </div>
            <datalist id="hyderabad-zones">
              {AGENCY.serviceZones.map((zone) => (
                <option key={zone} value={zone} />
              ))}
            </datalist>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="wa-consumer" className="block text-sm font-bold text-slate-800 mb-1">
              Customer Code / Consumer ID (Optional)
            </label>
            <input
              id="wa-consumer"
              name="consumerId"
              type="text"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="If already registered with Trivikrama Gas Agency"
              value={consumerId}
              onChange={(e) => setConsumerId(e.target.value)}
              className="form-control"
              enterKeyHint="next"
            />
          </div>

          <div>
            <label htmlFor="wa-po-number" className="block text-sm font-bold text-slate-800 mb-1">
              PO Number (Optional)
            </label>
            <input
              id="wa-po-number"
              name="poNumber"
              type="text"
              placeholder="e.g. PO/2026/0142"
              value={poNumber}
              onChange={(e) => setPoNumber(e.target.value)}
              className="form-control"
              enterKeyHint="next"
            />
          </div>
        </div>

        <div>
          <label htmlFor="wa-notes" className="block text-sm font-bold text-slate-800 mb-1">
            Delivery Slot / Landmark Notes (Optional)
          </label>
          <textarea
            id="wa-notes"
            name="notes"
            rows={2}
            placeholder="e.g. Morning delivery before 10 AM, Gate 2 near weigh bridge"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="form-control"
          />
        </div>

        <button
          type="submit"
          className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-[#15803d] px-6 py-3.5 text-base font-bold text-white shadow-md hover:bg-[#166534] transition-colors cursor-pointer"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          <span>Send PO / Refill Order on WhatsApp</span>
        </button>

        {statusMessage && (
          <p role="status" className="text-sm font-medium text-[var(--iocl-navy)]">
            {statusMessage}
          </p>
        )}
      </form>

      {/* Live Preview Panel */}
      <aside className="lg:col-span-5 space-y-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-[var(--iocl-navy)]">
              2. Live WhatsApp Message Preview
            </h2>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#e7f8ed] border border-emerald-200 p-4 font-mono text-xs text-slate-800 leading-relaxed">
            {orderMessage}
          </pre>

          <p className="mt-4 text-xs text-slate-500 leading-relaxed">
            Clicking <strong>Book Refill on WhatsApp</strong> opens WhatsApp directly with{" "}
            <strong className="text-slate-700">{AGENCY.phone}</strong>. No app login or
            account password required.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-[var(--iocl-navy)] p-6 text-white">
          <h3 className="font-bold text-amber-300">Urgent Kitchen / Factory Dispatch?</h3>
          <p className="mt-1.5 text-sm text-slate-200">
            For immediate same-day tanker or emergency manifold support in Kattedan Industrial Area,
            call our dispatch desk directly.
          </p>
          <a
            href={AGENCY.phoneHref}
            className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--iocl-orange)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--iocl-orange-dark)]"
          >
            Call {AGENCY.phone}
          </a>
        </div>
      </aside>
      </div>
    </div>
  );
}
