import { Suspense } from "react";
import type { Metadata } from "next";
import { WhatsAppOrderForm } from "@/components/WhatsAppOrderForm";

export const metadata: Metadata = {
  title: "WhatsApp Refill Order",
  description:
    "Book Indane 19 kg, XtraTej, or 47.5 kg commercial LPG cylinder refills in 30 seconds via WhatsApp from Trivikrama Gas Agency, Kattedan, Hyderabad.",
};

async function OrderFormWithParams({
  searchParams,
}: {
  searchParams: Promise<{ cylinder?: string }>;
}) {
  const params = await searchParams;
  return <WhatsAppOrderForm initialCylinder={params.cylinder} />;
}

export default function WhatsAppOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ cylinder?: string }>;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <header className="max-w-3xl space-y-3 mb-10">
        <p className="text-xs font-bold uppercase tracking-widest text-[#15803d]">
          Instant Commercial Booking
        </p>
        <h1 className="text-3xl font-extrabold text-[var(--iocl-navy)] sm:text-4xl">
          WhatsApp Cylinder Refill Order
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          Select your cylinder size, quantity, and Hyderabad delivery zone below. Your order
          is formatted cleanly and sent straight to our Kattedan dispatch team on WhatsApp.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
            Loading WhatsApp order builder...
          </div>
        }
      >
        <OrderFormWithParams searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
