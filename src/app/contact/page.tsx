import type { Metadata } from "next";
import Link from "next/link";
import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { AGENCY } from "@/data/agency";

export const metadata: Metadata = {
  title: "Contact & Location",
  description:
    "Visit or contact Indane – Trivikrama Gas Agency at Plot No. 88, Kattedan Industrial Area, Hyderabad – 500077.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <header className="max-w-3xl space-y-3 mb-10">
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--iocl-orange)]">
          Kattedan Industrial Area, Hyderabad
        </p>
        <h1 className="text-3xl font-extrabold text-[var(--iocl-navy)] sm:text-4xl">
          Contact &amp; Depot Location
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          Reach our commercial dispatch desk by phone, WhatsApp, or email, or visit our
          authorized Indane distributorship in Kattedan.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
            <div className="flex items-start gap-3">
              <MapPin className="mt-1 h-5 w-5 shrink-0 text-[var(--iocl-orange)]" aria-hidden="true" />
              <div>
                <h2 className="font-bold text-[var(--iocl-navy)]">Agency Address</h2>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">{AGENCY.address}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="mt-1 h-5 w-5 shrink-0 text-[var(--iocl-orange)]" aria-hidden="true" />
              <div>
                <h2 className="font-bold text-[var(--iocl-navy)]">Dispatch &amp; Bookings</h2>
                <a
                  href={AGENCY.phoneHref}
                  className="mt-1 inline-block text-base font-bold text-slate-900 hover:text-[var(--iocl-orange)]"
                >
                  {AGENCY.phone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="mt-1 h-5 w-5 shrink-0 text-[var(--iocl-orange)]" aria-hidden="true" />
              <div>
                <h2 className="font-bold text-[var(--iocl-navy)]">Email</h2>
                <a
                  href={AGENCY.emailHref}
                  className="mt-1 inline-block text-sm font-semibold text-slate-800 hover:underline"
                >
                  {AGENCY.email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="mt-1 h-5 w-5 shrink-0 text-[var(--iocl-orange)]" aria-hidden="true" />
              <div>
                <h2 className="font-bold text-[var(--iocl-navy)]">Operating Hours</h2>
                <p className="mt-1 text-sm text-slate-600">{AGENCY.hours}</p>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
              <Link
                href="/whatsapp-order"
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#15803d] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#166534]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp Order</span>
              </Link>
              <a
                href={AGENCY.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-[var(--iocl-navy)] hover:bg-slate-50"
              >
                <span>Open in Maps</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs h-[380px] lg:h-full min-h-[360px]">
            <iframe
              title="Indane Trivikrama Gas Agency Location Map"
              src={AGENCY.mapEmbedUrl}
              className="h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
