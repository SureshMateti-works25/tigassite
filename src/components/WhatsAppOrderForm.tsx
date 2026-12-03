"use client";

import { useMemo, useRef, useState } from "react";
import { Check, Copy, MessageCircle, AlertCircle } from "lucide-react";
import { AGENCY } from "@/data/agency";
import { useFormAriaSync } from "@/lib/form-a11y";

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
  const [quantity, setQuantity] = useState<string>("2");
  const [businessName, setBusinessName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [area, setArea] = useState<string>("Kattedan Industrial Area");
  const [consumerId, setConsumerId] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>("");

  const orderMessage = useMemo(() => {
    const lines = [
      `*Indane Commercial Refill Order*`,
      `Agency: ${AGENCY.name}`,
      `----------------------------`,
      `Customer Type: ${customerType}`,
      `Cylinder: ${cylinder}`,
      `Quantity: ${quantity || "1"}`,
      `Business / Unit: ${businessName || "[Business Name]"}`,
      `Contact Phone: ${phone || "[Phone Number]"}`,
      `Delivery Area: ${area || "Kattedan"}`,
    ];
    if (consumerId.trim()) lines.push(`Indane Consumer ID: ${consumerId.trim()}`);
    if (notes.trim()) lines.push(`Notes: ${notes.trim()}`);
    return lines.join("\n");
  }, [area, businessName, consumerId, customerType, cylinder, notes, phone, quantity]);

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

    const url = `https://wa.me/${AGENCY.whatsappNumber}?text=${encodeURIComponent(
      orderMessage
    )}`;
    setStatusMessage("Opening WhatsApp with your formatted refill order.");
    window.open(url, "_blank", "noopener,noreferrer");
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
    <div className="grid gap-8 lg:grid-cols-12">
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        aria-labelledby="wa-form-heading"
        className="lg:col-span-7 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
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
              className="form-control"
              enterKeyHint="next"
            />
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

        <div>
          <label htmlFor="wa-consumer" className="block text-sm font-bold text-slate-800 mb-1">
            Indane Consumer ID (Optional)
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
          className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-[#15803d] px-6 py-3.5 text-base font-bold text-white shadow-md hover:bg-[#166534] transition-colors"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          <span>Book Refill on WhatsApp</span>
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
  );
}
