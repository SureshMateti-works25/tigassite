import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone, ShieldAlert, ExternalLink } from "lucide-react";
import { AGENCY } from "@/data/agency";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-[var(--iocl-navy-dark)] text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-white p-1.5">
                <Image
                  src="/images/trivikrama-logo.png"
                  alt="Trivikrama Gas Agency"
                  width={40}
                  height={40}
                  className="h-10 w-10 object-contain"
                />
              </div>
              <div className="rounded-lg bg-white p-1.5">
                <Image
                  src="/images/indianoil-logo.png"
                  alt="IndianOil"
                  width={40}
                  height={40}
                  className="h-10 w-10 object-contain"
                />
              </div>
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">{AGENCY.name}</h2>
              <p className="mt-1 text-sm text-slate-300 leading-relaxed">
                Authorized IndianOil (Indane) Commercial &amp; Industrial LPG distributor serving Kattedan Industrial Area and South Hyderabad.
              </p>
            </div>
            <a
              href={AGENCY.ioclLocatorUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200 underline underline-offset-4"
            >
              <span>Verified on IOCL Official Locator</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/products" className="hover:text-white transition-colors">
                  Commercial &amp; Industrial Cylinders
                </Link>
              </li>
              <li>
                <Link href="/whatsapp-order" className="hover:text-white transition-colors">
                  WhatsApp Refill Booking
                </Link>
              </li>
              <li>
                <Link href="/commercial-enquiry" className="hover:text-white transition-colors">
                  New Connection &amp; Bulk Quotes
                </Link>
              </li>
              <li>
                <Link href="/safety" className="hover:text-white transition-colors">
                  LPG Safety &amp; Compliance
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Location &amp; Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Service Zones */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Delivery Coverage
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-sm text-slate-300">
              {AGENCY.serviceZones.slice(0, 8).map((zone) => (
                <li key={zone} className="truncate">
                  • {zone}
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3 text-sm">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Office &amp; Dispatch
            </h3>
            <p className="flex items-start gap-2.5 text-slate-300">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--iocl-orange)]" aria-hidden="true" />
              <span>{AGENCY.address}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-[var(--iocl-orange)]" aria-hidden="true" />
              <a href={AGENCY.phoneHref} className="font-semibold text-white hover:underline">
                {AGENCY.phone}
              </a>
            </p>
            <p className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-[var(--iocl-orange)]" aria-hidden="true" />
              <a href={AGENCY.emailHref} className="hover:text-white hover:underline">
                {AGENCY.email}
              </a>
            </p>
            <div className="mt-3 flex items-center gap-2 rounded-lg bg-red-950/60 border border-red-800/60 px-3 py-2 text-xs text-red-200">
              <ShieldAlert className="h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
              <span>
                24×7 LPG Leak Helpline: <strong className="text-white">1906</strong>
              </span>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 flex flex-col gap-2 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2026 {AGENCY.name}. All rights reserved.
          </p>
          <p>
            Authorized Dealer for Indian Oil Corporation Ltd. (Indane).
          </p>
        </div>
      </div>
    </footer>
  );
}
