"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Menu, MessageCircle, Phone, UserCheck } from "lucide-react";
import { AGENCY } from "@/data/agency";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Cylinders & Bulk" },
  { href: "/whatsapp-order", label: "WhatsApp Order" },
  { href: "/commercial-enquiry", label: "Commercial Enquiry" },
  { href: "/safety", label: "Safety" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (
      typeof HTMLElement !== "undefined" &&
      !Object.hasOwn(HTMLElement.prototype, "popover")
    ) {
      import("@oddbird/popover-polyfill" as string).catch(() => {});
    }
  }, []);

  useEffect(() => {
    const header = headerRef.current;
    const inner = innerRef.current;
    const menu = menuRef.current;
    if (!header || !inner || !menu) return;

    let lastMeasuredHeaderWidth = 0;

    const syncLayout = () => {
      const wasWide = header.classList.contains("is-wide");
      const currentWidth = header.clientWidth;

      if (!wasWide && currentWidth <= lastMeasuredHeaderWidth) {
        return;
      }

      const wasOpen = menu.matches(":popover-open");
      header.classList.add("is-measuring");
      header.classList.add("is-wide");
      menu.removeAttribute("popover");

      const fits = inner.scrollWidth <= inner.clientWidth + 1;
      lastMeasuredHeaderWidth = currentWidth;

      if (fits) {
        header.classList.add("is-wide");
        menu.removeAttribute("popover");
      } else {
        header.classList.remove("is-wide");
        menu.setAttribute("popover", "auto");
        if (wasOpen) {
          try {
            (menu as HTMLElement & { showPopover?: () => void }).showPopover?.();
          } catch {
            // Ignore if already open
          }
        }
      }

      requestAnimationFrame(() => {
        header.classList.remove("is-measuring");
      });
    };

    syncLayout();

    const ro = new ResizeObserver(() => {
      syncLayout();
    });
    ro.observe(header);
    ro.observe(menu);

    return () => ro.disconnect();
  }, []);

  const handleLinkClick = () => {
    const menu = menuRef.current;
    if (menu && menu.hasAttribute("popover") && menu.matches(":popover-open")) {
      try {
        (menu as HTMLElement & { hidePopover?: () => void }).hidePopover?.();
      } catch {
        // Ignore
      }
    }
  };

  return (
    <header
      ref={headerRef}
      className="site-header sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md"
    >
      {/* Top IOCL utility bar */}
      <div className="bg-[var(--iocl-navy-dark)] text-white text-xs py-1.5 px-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <p className="font-medium tracking-wide">
            Authorized IndianOil (Indane) Commercial &amp; Industrial LPG Distributor • Kattedan, Hyderabad
          </p>
          <div className="flex items-center gap-4">
            <a
              href={AGENCY.phoneHref}
              className="inline-flex items-center gap-1.5 font-semibold text-amber-300 hover:text-white transition-colors"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{AGENCY.phone}</span>
            </a>
            <span className="hidden sm:inline text-slate-300">|</span>
            <span className="hidden sm:inline font-medium text-slate-200">
              LPG Emergency: <strong className="text-orange-300">1906</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Main header row */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div
          ref={innerRef}
          className="header-inner flex h-18 items-center justify-between gap-4"
        >
          <Link
            href="/"
            className="site-logo flex items-center gap-3 rounded-lg py-1"
            aria-label="Indane Trivikrama Gas Agency Home"
          >
            <Image
              src="/images/indane-banner-logo.png"
              alt="IndianOil Indane - Safe, Reliable, Convenient"
              width={132}
              height={44}
              className="h-10 w-auto rounded-xs object-contain"
              priority
            />
            <div className="hidden sm:flex items-center gap-2.5 border-l border-slate-200 pl-3">
              <Image
                src="/images/trivikrama-logo.png"
                alt="Trivikrama Gas Agency Logo"
                width={38}
                height={38}
                className="h-9 w-9 rounded-md object-contain"
                priority
              />
              <div className="flex flex-col leading-tight">
                <span className="text-base font-extrabold tracking-tight text-[var(--iocl-navy)]">
                  Trivikrama Gas Agency
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--iocl-orange)]">
                  Kattedan • Hyderabad
                </span>
              </div>
            </div>
          </Link>

          <nav className="site-nav flex items-center gap-3" aria-label="Primary">
            <button
              className="menu-button inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-[var(--iocl-navy)] shadow-xs hover:bg-slate-50"
              type="button"
              {...({
                popovertarget: "site-menu",
                popovertargetaction: "toggle",
              } as Record<string, string>)}
              aria-controls="site-menu"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
              <span>Menu</span>
            </button>

            <ul id="site-menu" ref={menuRef} className="site-menu">
              {NAV_ITEMS.map((item) => {
                const isCurrent = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="nav-link w-full"
                      aria-current={isCurrent ? "page" : undefined}
                      onClick={handleLinkClick}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
              <li className="mt-2 pt-2 border-t border-slate-100 lg:mt-0 lg:pt-0 lg:border-0 lg:ml-2 flex flex-col gap-2 lg:flex-row">
                <Link
                  href="/portal"
                  onClick={handleLinkClick}
                  className="inline-flex min-h-11 w-full lg:w-auto items-center justify-center gap-2 rounded-lg bg-[var(--iocl-navy)] px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-[var(--iocl-navy-dark)] transition-colors"
                >
                  <UserCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Customer Login</span>
                </Link>
                <Link
                  href="/whatsapp-order"
                  onClick={handleLinkClick}
                  className="inline-flex min-h-11 w-full lg:w-auto items-center justify-center gap-2 rounded-lg bg-[#15803d] px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-[#166534] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Quick Refill</span>
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
}
