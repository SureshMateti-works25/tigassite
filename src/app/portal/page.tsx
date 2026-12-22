import type { Metadata } from "next";
import { CustomerPortalApp } from "@/components/CustomerPortalApp";

export const metadata: Metadata = {
  title: "Customer Self-Service Portal",
  description:
    "Sign in to Indane – Trivikrama Gas Agency Customer Portal to place LPG refill orders & POs, download GST tax invoices, check ledger & empty cylinder balances.",
};

export default function CustomerPortalPage() {
  return <CustomerPortalApp />;
}
