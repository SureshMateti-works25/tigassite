"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CAROUSEL_SLIDES } from "@/data/agency";

export function BrandCarousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % CAROUSEL_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [paused]);

  const prevSlide = () =>
    setActive((prev) => (prev - 1 + CAROUSEL_SLIDES.length) % CAROUSEL_SLIDES.length);
  const nextSlide = () =>
    setActive((prev) => (prev + 1) % CAROUSEL_SLIDES.length);

  const slide = CAROUSEL_SLIDES[active];

  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-white/15 bg-white shadow-2xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Indane Brand and Product Showcase"
    >
      <div className="relative h-64 sm:h-72 w-full bg-slate-100">
        <Image
          src={slide.src}
          alt={slide.alt}
          fill
          sizes="(max-width: 1024px) 100vw, 45vw"
          className="object-cover object-center transition-opacity duration-300"
          priority={active === 0}
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-transparent p-4 text-white">
          <p className="text-sm font-extrabold tracking-tight">{slide.caption}</p>
          <p className="text-xs text-slate-200">{slide.subcaption}</p>
        </div>

        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous brand slide"
          className="absolute left-2.5 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/65 text-white hover:bg-slate-900 transition-colors"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next brand slide"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/65 text-white hover:bg-slate-900 transition-colors"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Dots & Quick Links */}
      <div className="flex items-center justify-between bg-white px-4 py-2.5">
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose a slide">
          {CAROUSEL_SLIDES.map((s, idx) => (
            <button
              key={s.src}
              type="button"
              role="tab"
              aria-selected={idx === active}
              aria-label={`Slide ${idx + 1}: ${s.caption}`}
              onClick={() => setActive(idx)}
              className={`h-2.5 rounded-full transition-all ${
                idx === active
                  ? "w-6 bg-[var(--iocl-orange)]"
                  : "w-2.5 bg-slate-300 hover:bg-slate-400"
              }`}
            />
          ))}
        </div>
        <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--iocl-navy)]">
          Kattedan Depot Open
        </span>
      </div>
    </div>
  );
}
