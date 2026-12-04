import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, FileText, MessageCircle } from "lucide-react";
import { CYLINDER_PRODUCTS, LPG_SEGMENTS } from "@/data/agency";

export const metadata: Metadata = {
  title: "Commercial & Industrial Cylinders",
  description:
    "Explore Indane 19 kg Commercial, 19 kg XtraTej, 47.5 kg LOT/VOT, and 425 kg Bulk LPG solutions from Trivikrama Gas Agency, Kattedan, Hyderabad.",
};

export default function ProductsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <header className="max-w-3xl space-y-3">
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--iocl-orange)]">
          IOCL Indane Commercial Portfolio
        </p>
        <h1 className="text-3xl font-extrabold text-[var(--iocl-navy)] sm:text-4xl">
          Commercial &amp; Industrial LPG Cylinders
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          From compact 19 kg commercial cylinders for cafes and bakeries to 47.5 kg LOT/VOT
          industrial banks and bulk manifold setups, every cylinder is supplied with intact
          IndianOil seals and GST tax invoices.
        </p>
      </header>

      {/* 3-Segment Overview */}
      <section className="mt-10 grid gap-6 md:grid-cols-3" aria-label="LPG by Segment">
        {LPG_SEGMENTS.map((seg) => (
          <div
            key={seg.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-6"
          >
            <div className="space-y-3">
              <span className="inline-block rounded-full bg-[var(--iocl-navy)] px-3 py-1 text-xs font-bold text-white">
                {seg.tabLabel}
              </span>
              <h2 className="text-lg font-extrabold text-[var(--iocl-navy)]">
                {seg.eyebrow}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">{seg.subtitle}</p>
              <ul className="space-y-1.5 pt-2 text-xs text-slate-700">
                {seg.cylinders.map((c) => (
                  <li key={c} className="flex items-start gap-1.5">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Link
              href={seg.ctaHref}
              className="mt-5 inline-flex min-h-10 items-center justify-center rounded-xl bg-[var(--iocl-orange)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--iocl-orange-dark)] transition-colors"
            >
              {seg.ctaLabel}
            </Link>
          </div>
        ))}
      </section>

      {/* Detailed Product Cards */}
      <div className="mt-10 space-y-8">
        {CYLINDER_PRODUCTS.map((product) => (
          <section
            key={product.id}
            className="grid gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:grid-cols-12 lg:items-center"
          >
            <div className="lg:col-span-4 rounded-xl bg-slate-50 p-4 flex items-center justify-center">
              <Image
                src={product.image}
                alt={product.name}
                width={380}
                height={260}
                className="h-56 w-full object-contain"
              />
            </div>

            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[var(--iocl-navy)]/10 px-3 py-1 text-xs font-bold text-[var(--iocl-navy)]">
                  {product.category}
                </span>
                {product.badge && (
                  <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-[var(--iocl-orange-dark)]">
                    {product.badge}
                  </span>
                )}
              </div>

              <h2 className="text-2xl font-extrabold text-[var(--iocl-navy)]">
                {product.name}
              </h2>
              <p className="text-slate-600 leading-relaxed">{product.summary}</p>

              <div className="grid gap-3 sm:grid-cols-2">
                {product.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded-lg border border-slate-100 bg-slate-50 px-3.5 py-2.5"
                  >
                    <div className="text-xs font-medium text-slate-500">{spec.label}</div>
                    <div className="text-sm font-bold text-slate-900">{spec.value}</div>
                  </div>
                ))}
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Ideal Applications
                </h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {product.idealFor.map((item) => (
                    <li
                      key={item}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href={`/whatsapp-order?cylinder=${encodeURIComponent(product.weight)}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#15803d] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#166534] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Book {product.weight} on WhatsApp</span>
                </Link>
                <Link
                  href="/commercial-enquiry"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-[var(--iocl-navy)] hover:bg-slate-50"
                >
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  <span>Request Monthly Contract Quote</span>
                </Link>
              </div>
            </div>
          </section>
        ))}
      </div>

      {/* Comparison Table */}
      <section className="mt-14">
        <h2 className="text-2xl font-extrabold text-[var(--iocl-navy)]">
          Quick Cylinder Comparison
        </h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-[var(--iocl-navy)] text-white">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Cylinder Type</th>
                <th className="px-5 py-3.5 font-semibold">Net LPG</th>
                <th className="px-5 py-3.5 font-semibold">Best Suited For</th>
                <th className="px-5 py-3.5 font-semibold">Valve / Setup</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="px-5 py-3.5 font-bold text-[var(--iocl-navy)]">Indane 19 kg Commercial</td>
                <td className="px-5 py-3.5 font-mono">19.0 kg</td>
                <td className="px-5 py-3.5">Restaurants, Bakeries, Cloud Kitchens</td>
                <td className="px-5 py-3.5">Standard Commercial Regulator</td>
              </tr>
              <tr className="bg-slate-50/70">
                <td className="px-5 py-3.5 font-bold text-[var(--iocl-navy)]">Indane XtraTej 19 kg</td>
                <td className="px-5 py-3.5 font-mono">19.0 kg</td>
                <td className="px-5 py-3.5">High-heat Tandoors, QSRs, Banquets</td>
                <td className="px-5 py-3.5">Standard Commercial (Nano-fortified LPG)</td>
              </tr>
              <tr>
                <td className="px-5 py-3.5 font-bold text-[var(--iocl-navy)]">Indane 47.5 kg Industrial</td>
                <td className="px-5 py-3.5 font-mono">47.5 kg</td>
                <td className="px-5 py-3.5">Factories, Furnaces, Boilers, Resorts</td>
                <td className="px-5 py-3.5">VOT or LOT (Manifold Bank)</td>
              </tr>
              <tr className="bg-slate-50/70">
                <td className="px-5 py-3.5 font-bold text-[var(--iocl-navy)]">425 kg Jumbo / Bulk</td>
                <td className="px-5 py-3.5 font-mono">425 kg+</td>
                <td className="px-5 py-3.5">Large Industrial Plants &amp; 24/7 Units</td>
                <td className="px-5 py-3.5">PESO-Engineered Bulk / Manifold</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
