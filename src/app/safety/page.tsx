import type { Metadata } from "next";
import Link from "next/link";
import { PhoneCall, ShieldAlert, ShieldCheck } from "lucide-react";
import { AGENCY, SAFETY_RULES } from "@/data/agency";

export const metadata: Metadata = {
  title: "LPG Safety & Compliance",
  description:
    "Commercial and industrial LPG safety guidelines, PESO compliance, seal verification, and 1906 emergency leak response.",
};

export default function SafetyPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <header className="max-w-3xl space-y-3 mb-10">
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--iocl-orange)]">
          PESO &amp; IndianOil Standards
        </p>
        <h1 className="text-3xl font-extrabold text-[var(--iocl-navy)] sm:text-4xl">
          Commercial LPG Safety &amp; Handling Guidelines
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          Safe storage, manifold inspection, and leak readiness protect your kitchen staff,
          factory floor, and business continuity.
        </p>
      </header>

      {/* Emergency Banner */}
      <div className="mb-10 rounded-2xl border border-red-200 bg-red-50 p-6 sm:p-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-red-950">
              Smell Gas? Call 24×7 LPG Emergency Helpline: 1906
            </h2>
            <p className="mt-1 text-sm text-red-900">
              Turn off regulators immediately, open all doors/windows, and do NOT turn on or
              off any electrical switches.
            </p>
          </div>
        </div>
        <a
          href="tel:1906"
          className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white hover:bg-red-700"
        >
          <PhoneCall className="h-4 w-4" aria-hidden="true" />
          <span>Dial 1906</span>
        </a>
      </div>

      {/* Safety Cards */}
      <div className="grid gap-6 md:grid-cols-2">
        {SAFETY_RULES.map((rule, idx) => (
          <article
            key={rule.title}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-2.5"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--iocl-navy)] font-mono text-xs font-bold text-white">
                0{idx + 1}
              </span>
              <ShieldCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" />
              <h2 className="text-lg font-bold text-[var(--iocl-navy)]">{rule.title}</h2>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{rule.detail}</p>
          </article>
        ))}
      </div>

      <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-bold text-[var(--iocl-navy)]">
            Need a Commercial Kitchen or Manifold Safety Check?
          </h2>
          <p className="text-sm text-slate-600">
            Contact our Kattedan depot team at {AGENCY.phone} for regulator, hose, or manifold guidance.
          </p>
        </div>
        <Link
          href="/contact"
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--iocl-navy)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--iocl-navy-dark)]"
        >
          Contact Agency
        </Link>
      </div>
    </div>
  );
}
