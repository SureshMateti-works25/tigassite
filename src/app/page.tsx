import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  FileText,
  Flame,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { AGENCY, CYLINDER_PRODUCTS, INDUSTRIES_SERVED } from "@/data/agency";

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[var(--iocl-navy-dark)] via-[var(--iocl-navy)] to-[#124e8c] text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-amber-200 backdrop-blur-xs">
              <ShieldCheck className="h-4 w-4 text-[var(--iocl-orange)]" aria-hidden="true" />
              <span>Authorized IndianOil (Indane) Commercial &amp; Industrial Dealer</span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl lg:leading-[1.12]">
              Reliable Commercial &amp; Industrial LPG for{" "}
              <span className="text-[var(--iocl-orange)]">Kattedan &amp; Hyderabad</span>
            </h1>

            <p className="max-w-2xl text-base text-slate-200 sm:text-lg leading-relaxed">
              <strong>Indane – Trivikrama Gas Agency</strong> supplies genuine 19 kg, XtraTej,
              47.5 kg LOT/VOT, and bulk manifold LPG solutions to restaurants, hotels, factories,
              and commercial kitchens with same-day dispatch and 100% GST-compliant billing.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/whatsapp-order"
                className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-xl bg-[var(--iocl-orange)] px-6 py-3 text-base font-bold text-white shadow-lg hover:bg-[var(--iocl-orange-dark)] transition-colors"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                <span>Book Refill on WhatsApp</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <a
                href={AGENCY.phoneHref}
                className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-base font-semibold text-white hover:bg-white/20 transition-colors"
              >
                <Phone className="h-5 w-5 text-amber-300" aria-hidden="true" />
                <span>Call {AGENCY.phone}</span>
              </a>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 sm:grid-cols-3 border-t border-white/15 text-sm">
              <div className="flex items-center gap-2">
                <Truck className="h-5 w-5 shrink-0 text-[var(--iocl-orange)]" aria-hidden="true" />
                <span>Same-Day Dispatch</span>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 shrink-0 text-[var(--iocl-orange)]" aria-hidden="true" />
                <span>GST Input Credit</span>
              </div>
              <div className="col-span-2 sm:col-span-1 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 shrink-0 text-[var(--iocl-orange)]" aria-hidden="true" />
                <span>PESO &amp; IOCL Certified</span>
              </div>
            </div>
          </div>

          {/* Right Hero Visual Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/15 bg-white p-5 text-slate-900 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <Image
                  src="/images/indianoil-full.jpg"
                  alt="IndianOil Indane"
                  width={150}
                  height={46}
                  className="h-10 w-auto object-contain"
                  priority
                />
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                  Kattedan Depot Open
                </span>
              </div>

              <div className="relative my-4 overflow-hidden rounded-xl bg-slate-50">
                <Image
                  src="/images/indane-products.png"
                  alt="Indane Commercial and Industrial LPG Cylinders"
                  width={560}
                  height={340}
                  className="h-56 w-full object-contain p-2"
                  priority
                />
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3.5 py-2.5">
                  <span className="font-semibold text-[var(--iocl-navy)]">19 kg Commercial / XtraTej</span>
                  <Link
                    href="/whatsapp-order?cylinder=19kg"
                    className="font-bold text-[var(--iocl-orange)] hover:underline"
                  >
                    Order →
                  </Link>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3.5 py-2.5">
                  <span className="font-semibold text-[var(--iocl-navy)]">47.5 kg Industrial LOT / VOT</span>
                  <Link
                    href="/whatsapp-order?cylinder=47.5kg"
                    className="font-bold text-[var(--iocl-orange)] hover:underline"
                  >
                    Order →
                  </Link>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3.5 py-2.5">
                  <span className="font-semibold text-[var(--iocl-navy)]">425 kg Bulk &amp; Manifolds</span>
                  <Link
                    href="/commercial-enquiry"
                    className="font-bold text-[var(--iocl-orange)] hover:underline"
                  >
                    Get Quote →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Range Section */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-18">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[var(--iocl-orange)]">
              Commercial &amp; Industrial LPG
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[var(--iocl-navy)] sm:text-3xl">
              Indane Cylinders &amp; Bulk Solutions
            </h2>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--iocl-navy)] hover:text-[var(--iocl-orange)]"
          >
            <span>Compare all cylinder specs</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {CYLINDER_PRODUCTS.map((product) => (
            <article
              key={product.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-shadow hover:shadow-md"
            >
              <div className="relative h-44 bg-slate-50 p-3">
                {product.badge && (
                  <span className="absolute top-3 left-3 z-10 rounded-full bg-[var(--iocl-navy)] px-2.5 py-1 text-[11px] font-bold text-white">
                    {product.badge}
                  </span>
                )}
                <Image
                  src={product.image}
                  alt={product.name}
                  width={360}
                  height={220}
                  className="h-full w-full object-contain"
                />
              </div>

              <div className="flex flex-1 flex-col p-5">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--iocl-orange)]">
                  {product.category} • {product.weight}
                </span>
                <h3 className="mt-1 text-lg font-bold text-[var(--iocl-navy)]">
                  {product.name}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed flex-1">
                  {product.summary}
                </p>

                <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-700">
                  {product.idealFor.slice(0, 3).map((use) => (
                    <li key={use} className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
                      <span>{use}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex gap-2">
                  <Link
                    href={`/whatsapp-order?cylinder=${encodeURIComponent(product.weight)}`}
                    className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[var(--iocl-orange)] px-3 py-2 text-xs font-bold text-white hover:bg-[var(--iocl-orange-dark)] transition-colors"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Book Now</span>
                  </Link>
                  <Link
                    href="/products"
                    className="inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Specs
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Why Choose Us + Jyothi-style 3-Step WhatsApp Highlight */}
      <section className="bg-white border-y border-slate-200">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-18">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div className="space-y-5">
              <p className="text-xs font-bold uppercase tracking-widest text-[var(--iocl-orange)]">
                Zero-Wait Refill Ordering
              </p>
              <h2 className="text-2xl font-extrabold text-[var(--iocl-navy)] sm:text-3xl">
                Order Commercial LPG in 30 Seconds via WhatsApp
              </h2>
              <p className="text-slate-600 leading-relaxed">
                No call queues or waiting on hold. Select your cylinder type, quantity, and
                delivery area in Kattedan or Hyderabad—our WhatsApp Order Builder formats your
                booking for instant dispatch confirmation.
              </p>

              <ol className="space-y-4 pt-2">
                {[
                  {
                    step: "01",
                    title: "Pick Cylinder & Quantity",
                    desc: "Choose 19 kg Commercial, 19 kg XtraTej, or 47.5 kg LOT/VOT cylinders.",
                  },
                  {
                    step: "02",
                    title: "Enter Business & Delivery Zone",
                    desc: "Add your restaurant/factory name, area, and optional Indane Consumer ID.",
                  },
                  {
                    step: "03",
                    title: "Send & Track Dispatch",
                    desc: "Tap Book on WhatsApp to message our Kattedan dispatch desk directly.",
                  },
                ].map((item) => (
                  <li key={item.step} className="flex items-start gap-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--iocl-navy)] font-mono text-sm font-bold text-white">
                      {item.step}
                    </span>
                    <div>
                      <h3 className="font-bold text-[var(--iocl-navy)]">{item.title}</h3>
                      <p className="text-sm text-slate-600">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="pt-2">
                <Link
                  href="/whatsapp-order"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#15803d] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#166534] transition-colors"
                >
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  <span>Open WhatsApp Order Builder</span>
                </Link>
              </div>
            </div>

            {/* Industries Served Grid */}
            <div className="grid gap-4 sm:grid-cols-2">
              {INDUSTRIES_SERVED.map((industry) => (
                <div
                  key={industry.title}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--iocl-navy)]/10 text-[var(--iocl-navy)]">
                    <Building2 className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3 font-bold text-[var(--iocl-navy)]">
                    {industry.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    {industry.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Coverage & Depot Location CTA */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-18">
        <div className="rounded-3xl bg-[var(--iocl-navy)] p-8 text-white sm:p-10 lg:grid lg:grid-cols-12 lg:items-center lg:gap-8">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              <span>Kattedan Industrial Area, Hyderabad</span>
            </div>
            <h2 className="text-2xl font-extrabold sm:text-3xl">
              Fast Delivery Across South &amp; West Hyderabad Industrial Belts
            </h2>
            <p className="text-sm text-slate-200 leading-relaxed">
              {AGENCY.address}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {AGENCY.serviceZones.map((zone) => (
                <span
                  key={zone}
                  className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-slate-100"
                >
                  {zone}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 lg:col-span-5 lg:mt-0 lg:items-end">
            <div className="w-full max-w-sm rounded-2xl bg-white/10 p-5 backdrop-blur-xs border border-white/15 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-200">
                <Clock className="h-4 w-4" aria-hidden="true" />
                <span>{AGENCY.hours}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Flame className="h-4 w-4 text-[var(--iocl-orange)]" aria-hidden="true" />
                <span>Need a new commercial GST connection?</span>
              </div>
              <div className="flex flex-col gap-2 pt-1 sm:flex-row">
                <Link
                  href="/commercial-enquiry"
                  className="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg bg-[var(--iocl-orange)] px-4 py-2 text-sm font-bold text-white hover:bg-[var(--iocl-orange-dark)]"
                >
                  Request Bulk Quote
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/30 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10"
                >
                  Directions
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
