"use client";

import { useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Mail, MessageCircle } from "lucide-react";
import { AGENCY } from "@/data/agency";
import { useFormAriaSync } from "@/lib/form-a11y";

export function CommercialEnquiryForm() {
  const formRef = useRef<HTMLFormElement>(null);
  useFormAriaSync(formRef);

  const [submitted, setSubmitted] = useState(false);
  const [summaryText, setSummaryText] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = formRef.current;
    if (!form) return;

    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector<HTMLElement>(":invalid");
      firstInvalid?.focus();
      return;
    }

    const data = new FormData(form);
    const lines = [
      `*Commercial / New Connection Enquiry*`,
      `Company: ${data.get("company")}`,
      `Contact Person: ${data.get("contactName")}`,
      `Phone: ${data.get("phone")}`,
      `Email: ${data.get("email") || "N/A"}`,
      `GSTIN: ${data.get("gstin") || "To be shared"}`,
      `Requirement: ${data.get("requirement")}`,
      `Monthly Consumption: ${data.get("monthlyVolume")}`,
      `Address: ${data.get("address")}`,
    ];
    setSummaryText(lines.join("\n"));
    setSubmitted(true);
  };

  if (submitted) {
    const waUrl = `https://wa.me/${AGENCY.whatsappNumber}?text=${encodeURIComponent(
      summaryText
    )}`;
    const mailUrl = `mailto:${AGENCY.email}?subject=${encodeURIComponent(
      "Commercial LPG / New Connection Enquiry"
    )}&body=${encodeURIComponent(summaryText)}`;

    return (
      <div
        role="status"
        className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 sm:p-8 space-y-4"
      >
        <div className="flex items-center gap-3 text-emerald-800">
          <CheckCircle2 className="h-7 w-7 shrink-0" aria-hidden="true" />
          <h2 className="text-xl font-extrabold">Enquiry Ready to Send</h2>
        </div>
        <p className="text-sm text-emerald-900 leading-relaxed">
          Your commercial quotation details are prepared. Send them directly via WhatsApp for
          the fastest response, or via email for formal procurement records.
        </p>
        <pre className="whitespace-pre-wrap rounded-xl bg-white border border-emerald-200 p-4 font-mono text-xs text-slate-800">
          {summaryText}
        </pre>
        <div className="flex flex-wrap gap-3 pt-2">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#15803d] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#166534]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Send via WhatsApp</span>
          </a>
          <a
            href={mailUrl}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--iocl-navy)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--iocl-navy-dark)]"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>Send via Email</span>
          </a>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Edit Details
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby="enquiry-heading"
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
    >
      <h2 id="enquiry-heading" className="text-xl font-extrabold text-[var(--iocl-navy)]">
        Request a Commercial Quote / New Connection
      </h2>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="eq-company" className="block text-sm font-bold text-slate-800 mb-1">
            Company / Business Name <span aria-hidden="true" className="text-red-600">*</span>
          </label>
          <input
            id="eq-company"
            name="company"
            type="text"
            autoComplete="organization"
            required
            data-error="eq-company-error"
            className="form-control"
          />
          <div id="eq-company-error" className="field-error">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Enter your company or establishment name.</span>
          </div>
        </div>

        <div>
          <label htmlFor="eq-name" className="block text-sm font-bold text-slate-800 mb-1">
            Contact Person <span aria-hidden="true" className="text-red-600">*</span>
          </label>
          <input
            id="eq-name"
            name="contactName"
            type="text"
            autoComplete="name"
            required
            data-error="eq-name-error"
            className="form-control"
          />
          <div id="eq-name-error" className="field-error">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Enter the contact person&apos;s name.</span>
          </div>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="eq-phone" className="block text-sm font-bold text-slate-800 mb-1">
            Phone Number <span aria-hidden="true" className="text-red-600">*</span>
          </label>
          <input
            id="eq-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            required
            pattern="[0-9+\-\s]{10,15}"
            data-error="eq-phone-error"
            className="form-control"
          />
          <div id="eq-phone-error" className="field-error">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Enter a valid 10-digit phone number.</span>
          </div>
        </div>

        <div>
          <label htmlFor="eq-email" className="block text-sm font-bold text-slate-800 mb-1">
            Business Email (Optional)
          </label>
          <input
            id="eq-email"
            name="email"
            type="email"
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            data-error="eq-email-error"
            className="form-control"
          />
          <div id="eq-email-error" className="field-error">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Enter a valid email address (e.g. name@company.com).</span>
          </div>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="eq-gstin" className="block text-sm font-bold text-slate-800 mb-1">
            GSTIN (Optional)
          </label>
          <input
            id="eq-gstin"
            name="gstin"
            type="text"
            autoCorrect="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="15-character GSTIN"
            className="form-control font-mono uppercase"
          />
        </div>

        <div>
          <label htmlFor="eq-volume" className="block text-sm font-bold text-slate-800 mb-1">
            Estimated Monthly Consumption <span aria-hidden="true" className="text-red-600">*</span>
          </label>
          <select
            id="eq-volume"
            name="monthlyVolume"
            required
            defaultValue="10-30 Cylinders / month"
            className="form-control"
          >
            <option value="5-10 Cylinders / month">5 – 10 Cylinders / month</option>
            <option value="10-30 Cylinders / month">10 – 30 Cylinders / month</option>
            <option value="30-100 Cylinders / month">30 – 100 Cylinders / month</option>
            <option value="100+ Cylinders / Bulk Manifold">100+ Cylinders / Bulk Manifold</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="eq-req" className="block text-sm font-bold text-slate-800 mb-1">
          Requirement Type <span aria-hidden="true" className="text-red-600">*</span>
        </label>
        <select
          id="eq-req"
          name="requirement"
          required
          defaultValue="New Commercial Connection (19 kg / XtraTej)"
          className="form-control"
        >
          <option value="New Commercial Connection (19 kg / XtraTej)">
            New Commercial Connection (19 kg / XtraTej)
          </option>
          <option value="Industrial 47.5 kg LOT/VOT Supply">
            Industrial 47.5 kg LOT/VOT Supply
          </option>
          <option value="Manifold / Pipeline Consultation">
            Manifold / Pipeline Consultation
          </option>
          <option value="Switch / Transfer Existing Dealer to Trivikrama">
            Switch / Transfer Existing Dealer to Trivikrama
          </option>
        </select>
      </div>

      <div>
        <label htmlFor="eq-address" className="block text-sm font-bold text-slate-800 mb-1">
          Site / Delivery Address <span aria-hidden="true" className="text-red-600">*</span>
        </label>
        <textarea
          id="eq-address"
          name="address"
          rows={3}
          required
          autoComplete="street-address"
          data-error="eq-address-error"
          className="form-control"
        />
        <div id="eq-address-error" className="field-error">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Please enter the delivery site address.</span>
        </div>
      </div>

      <button
        type="submit"
        className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[var(--iocl-orange)] px-6 py-3.5 text-base font-bold text-white shadow-md hover:bg-[var(--iocl-orange-dark)] transition-colors"
      >
        Generate Commercial Enquiry
      </button>
    </form>
  );
}
