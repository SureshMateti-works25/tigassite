"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Factory,
  Flame,
  Home,
  UtensilsCrossed,
} from "lucide-react";
import { LPG_SEGMENTS, type LpgSegment } from "@/data/agency";

const SEGMENT_ICONS: Record<LpgSegment["id"], typeof Home> = {
  domestic: Home,
  commercial: UtensilsCrossed,
  industrial: Factory,
};

export function LpgSegmentsSection() {
  const [activeId, setActiveId] = useState<LpgSegment["id"]>("commercial");
  const segment =
    LPG_SEGMENTS.find((item) => item.id === activeId) ?? LPG_SEGMENTS[1];

  return (
    <section
      id="lpg-solutions"
      className="bg-slate-50 border-t border-slate-200"
      aria-labelledby="lpg-solutions-heading"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-18">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[var(--iocl-orange)]">
              Tailored Energy Solutions
            </p>
            <h2
              id="lpg-solutions-heading"
              className="mt-1 text-2xl font-extrabold text-[var(--iocl-navy)] sm:text-3xl"
            >
              LPG for Domestic, Commercial &amp; Industrial Needs
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Explore cylinder options, applications, and operational advantages across every
              Indane LPG segment.
            </p>
          </div>

          {/* Accessible Tablist */}
          <div
            role="tablist"
            aria-label="LPG customer segments"
            className="inline-flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xs"
          >
            {LPG_SEGMENTS.map((item) => {
              const Icon = SEGMENT_ICONS[item.id];
              const isSelected = item.id === activeId;
              return (
                <button
                  key={item.id}
                  id={`tab-${item.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`panel-${item.id}`}
                  onClick={() => setActiveId(item.id)}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
                    isSelected
                      ? "bg-[var(--iocl-navy)] text-white shadow-xs"
                      : "text-slate-700 hover:bg-slate-100 hover:text-[var(--iocl-navy)]"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.tabLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Segment Panel */}
        <div
          id={`panel-${segment.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${segment.id}`}
          className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:p-10"
        >
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            {/* Left Image & Cylinders */}
            <div className="lg:col-span-5 space-y-5">
              <div className="relative flex h-64 items-center justify-center rounded-2xl border border-slate-100 bg-slate-50 p-4">
                <Image
                  src={segment.image}
                  alt={segment.title}
                  width={360}
                  height={260}
                  className="h-full w-auto object-contain"
                />
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--iocl-navy)]">
                  <Flame className="h-4 w-4 text-[var(--iocl-orange)]" aria-hidden="true" />
                  <span>Recommended Cylinders</span>
                </h3>
                <ul className="space-y-1.5 text-sm text-slate-700">
                  {segment.cylinders.map((cyl) => (
                    <li key={cyl} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                      <span className="font-medium">{cyl}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right Details & Benefits */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <span className="inline-block rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-[var(--iocl-orange-dark)]">
                  {segment.eyebrow}
                </span>
                <h3 className="mt-2.5 text-2xl font-extrabold text-[var(--iocl-navy)]">
                  {segment.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed sm:text-base">
                  {segment.subtitle}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Key Applications
                </h4>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {segment.applications.map((app) => (
                    <span
                      key={app}
                      className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700"
                    >
                      {app}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {segment.benefits.map((benefit) => (
                  <div
                    key={benefit.title}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <h4 className="text-sm font-bold text-[var(--iocl-navy)]">
                      {benefit.title}
                    </h4>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                      {benefit.detail}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href={segment.ctaHref}
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[var(--iocl-orange)] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[var(--iocl-orange-dark)] transition-colors"
                >
                  <span>{segment.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/products"
                  className="inline-flex min-h-12 items-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[var(--iocl-navy)] hover:bg-slate-50"
                >
                  View Full Catalog
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
