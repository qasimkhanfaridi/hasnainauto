import React from "react";
import Link from "next/link";
import { ShoppingBag, Home, Wrench } from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";

// Real WhatsApp logo (same glyph as the floating WhatsApp button) — 2026-11-17 (sumair): the generic MessageCircle bubble is NOT the WhatsApp logo.
const WHATSAPP_PATH =
  "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z";

export const metadata = {
  title: { absolute: "404 - Page Not Found | Hasnain Auto Decoration" },
  description: "The page or automotive accessory you are looking for does not exist. Browse our complete catalog of car top covers, LED headlights, seat covers, and floor mats.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-surface-100 dark:bg-carbon-950 text-carbon-900 dark:text-slate-100">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="inline-flex p-4 rounded-3xl bg-red-brand/10 text-red-brand border border-red-brand/20">
          <Wrench className="w-12 h-12 stroke-[1.5]" />
        </div>

        <div>
          <div className="text-6xl font-black text-red-brand tracking-tighter">404</div>
          <h1 className="text-2xl font-black uppercase tracking-tight text-carbon-900 dark:text-white mt-2">
            PAGE NOT FOUND
          </h1>
          <p className="text-sm text-gray-600 dark:text-silver-400 mt-2">
            The page or auto accessory you are looking for might have been moved, renamed, or is temporarily out of stock.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/shop"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-red-brand hover:bg-red-dark text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-red-glow-sm transition-all"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Back to Shop</span>
          </Link>

          <Link
            href="/"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white dark:bg-carbon-900 hover:bg-gray-100 dark:hover:bg-carbon-800 text-carbon-900 dark:text-white border border-gray-300 dark:border-white/10 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
          >
            <Home className="w-4 h-4" />
            <span>Homepage</span>
          </Link>
        </div>

        <div className="pt-4 border-t border-gray-200 dark:border-white/10">
          <p className="text-xs text-gray-500 dark:text-silver-400 mb-2">Looking for a specific car part or fitment?</p>
          <a
            href={`https://wa.me/${BUSINESS_CONFIG.whatsappRaw}?text=${encodeURIComponent("Salam Hasnain Auto! I'm looking for an accessory for my car.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-bold text-whatsapp hover:underline"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" aria-hidden="true"><path d={WHATSAPP_PATH} /></svg>
            <span>Ask Hasnain Auto on WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
