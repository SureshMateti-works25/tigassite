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
      <div className="bg-[var(--iocl-navy-dark)] text-white text-[11px] sm:text-xs py-1 sm:py-1.5 px-3 sm:px-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
          <p className="font-medium tracking-wide truncate">
            <span className="sm:hidden">Authorized Indane LPG • Kattedan</span>
            <span className="hidden sm:inline">
              Authorized IndianOil (Indane) Commercial &amp; Industrial LPG Distributor • Kattedan, Hyderabad
            </span>
          </p>
          <div className="flex shrink-0 items-center gap-3 sm:gap-4">
            <a
              href={AGENCY.phoneHref}
              className="inline-flex items-center gap-1 font-semibold text-amber-300 hover:text-white transition-colors"
            >
              <Phone className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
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
      <div className="mx-auto max-w-7xl px-3 sm:px-6">
        <div
          ref={innerRef}
          className="header-inner flex h-15 sm:h-18 items-center justify-between gap-2 sm:gap-4"
        >
          <Link
            href="/"
            className="site-logo flex min-w-0 items-center gap-2 sm:gap-3 rounded-lg py-1"
            aria-label="Trivikrama Indane Gas Agency Home"
          >
            <Image
              src="/images/indane-banner-logo.png"
              alt="IndianOil Indane"
              width={132}
              height={44}
              className="h-7 sm:h-10 w-auto shrink-0 rounded-xs object-contain"
              priority
            />
            <div className="flex min-w-0 items-center gap-2 border-l border-slate-200 pl-2 sm:pl-3">
              <Image
                src="/images/trivikrama-logo.png"
                alt="Trivikrama Gas Agency Logo"
                width={38}
                height={38}
                className="hidden sm:block h-9 w-9 shrink-0 rounded-md object-contain"
                priority
              />
              <div className="flex min-w-0 flex-col leading-tight">
                <span className="text-[13px] sm:text-base font-extrabold tracking-tight text-[var(--iocl-navy)] truncate">
                  Trivikrama Indane Gas Agency
                </span>
                <span className="hidden sm:inline text-[11px] font-semibold uppercase tracking-wider text-[var(--iocl-orange)]">
                  Kattedan • Hyderabad
                </span>
              </div>
            </div>
          </Link>

          <nav className="site-nav flex shrink-0 items-center gap-2 sm:gap-3" aria-label="Primary">
            <button
              className="menu-button inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 bg-white text-[var(--iocl-navy)] shadow-xs hover:bg-slate-50 cursor-pointer"
              type="button"
              {...({
                popovertarget: "site-menu",
                popovertargetaction: "toggle",
              } as Record<string, string>)}
              aria-controls="site-menu"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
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
