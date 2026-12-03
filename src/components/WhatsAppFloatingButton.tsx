import Link from "next/link";
import { MessageCircle } from "lucide-react";

export function WhatsAppFloatingButton() {
  return (
    <Link
      href="/whatsapp-order"
      aria-label="Book Indane Commercial Gas Refill on WhatsApp"
      className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2.5 rounded-full bg-[#15803d] px-5 py-3.5 text-sm font-bold text-white shadow-xl ring-2 ring-white/80 hover:bg-[#166534] transition-transform hover:scale-105"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      <span className="hidden sm:inline">Order on WhatsApp</span>
      <span className="sm:hidden">Refill</span>
    </Link>
  );
}
