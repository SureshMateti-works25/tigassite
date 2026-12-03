import type { Metadata } from "next";
import { CheckCircle2, FileCheck2 } from "lucide-react";
import { CommercialEnquiryForm } from "@/components/CommercialEnquiryForm";

export const metadata: Metadata = {
  title: "Commercial Enquiry & New Connection",
  description:
    "Apply for a new Indane commercial LPG connection, GST billing, or bulk industrial manifold quote in Hyderabad.",
};

const REQUIRED_DOCS = [
  "GST Registration Certificate (for B2B GST Input Tax Credit)",
  "Firm PAN Card / Proprietor PAN",
  "Trade License / FSSAI / Factory License (as applicable)",
  "Premises Ownership or Rental/Lease Agreement",
  "Authorized Signatory Aadhaar / Photo ID & Letterhead Request",
];

export default function CommercialEnquiryPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <header className="max-w-3xl space-y-3 mb-10">
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--iocl-orange)]">
          B2B Onboarding &amp; Contracts
        </p>
        <h1 className="text-3xl font-extrabold text-[var(--iocl-navy)] sm:text-4xl">
          New Commercial Connection &amp; Bulk Quotes
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          Setting up a new restaurant, bakery, or factory in Kattedan or Hyderabad? Request a
          tailored cylinder allocation, manifold assessment, and GST credit billing setup.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <CommercialEnquiryForm />
        </div>

        <aside className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5 text-[var(--iocl-navy)]">
              <FileCheck2 className="h-6 w-6 text-[var(--iocl-orange)]" aria-hidden="true" />
              <h2 className="text-lg font-extrabold">New Connection Document Checklist</h2>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              Keep these documents ready for fast IOCL commercial KYC approval:
            </p>
            <ul className="mt-4 space-y-3 text-sm text-slate-700">
              {REQUIRED_DOCS.map((doc) => (
                <li key={doc} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-2">
            <h3 className="font-bold text-[var(--iocl-navy)]">Why B2B Clients Switch to Us</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              • Guaranteed genuine IndianOil weight &amp; seal integrity
              <br />• Dedicated Kattedan Industrial Area route dispatch
              <br />• 100% GST Tax Invoice for full Input Tax Credit
              <br />• Guidance on XtraTej fuel savings &amp; 47.5 kg manifold safety
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
