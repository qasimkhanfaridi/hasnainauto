"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { 
  ShieldCheck, 
  Car, 
  ArrowLeft,
  Lock,
  PhoneCall,
  Sparkles
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useVehicle } from "@/context/VehicleContext";
import { BUSINESS_CONFIG } from "@/config/business";
import { createCartWhatsAppUrl } from "@/utils/whatsapp";

const WHATSAPP_PATH =
  "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z";

export default function CheckoutPage() {
  const { items, cartSubtotal, closeCart } = useCart();
  const { selectedVehicle } = useVehicle();

  useEffect(() => {
    closeCart();
  }, [closeCart]);

  if (items.length === 0) {
    return (
      <div className="w-full bg-white dark:bg-carbon-950 min-h-screen py-16 text-gray-900 dark:text-gray-100 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-gray-50 dark:bg-carbon-900 border border-gray-200 dark:border-white/10 rounded-3xl p-8 text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-carbon-800 text-gray-500 flex items-center justify-center mx-auto">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-black text-gray-900 dark:text-white">Your Cart is Empty</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Select your car accessories and tap &quot;Order on WhatsApp&quot; for instant dispatch and delivery.
          </p>
          <Link
            href="/shop"
            className="inline-block w-full py-3.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-black text-xs uppercase tracking-wider transition-all"
          >
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  const whatsappUrl = createCartWhatsAppUrl({
    items,
    selectedVehicle,
  });

  return (
    <div className="w-full bg-white dark:bg-carbon-950 min-h-screen py-8 sm:py-12 text-gray-900 dark:text-gray-100">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        {/* Back Link */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Continue Shopping</span>
          </Link>
          <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>Instant WhatsApp Booking</span>
          </div>
        </div>

        {/* Main Card */}
        <div className="rounded-3xl bg-gray-50 dark:bg-carbon-900 border border-gray-200 dark:border-white/10 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider border border-emerald-500/20">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Zero-Hassle 1-Click Order</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tight">
              Order Confirmation
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto">
              No long forms or sign-ups required. Tap below to send your selected items directly to our Saddar showroom team on WhatsApp.
            </p>
          </div>

          {/* Vehicle Banner (if attached) */}
          {selectedVehicle && (
            <div className="p-3.5 rounded-2xl bg-white dark:bg-carbon-850 border border-gray-200 dark:border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-gray-800 dark:text-gray-200">
                <Car className="w-4 h-4 text-red-600" />
                <span>Selected Vehicle: {selectedVehicle.make} {selectedVehicle.model} {selectedVehicle.year || ""}</span>
              </div>
              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                Custom Fit Verified
              </span>
            </div>
          )}

          {/* Items Summary */}
          <div className="divide-y divide-gray-200 dark:divide-white/10 border-y border-gray-200 dark:border-white/10 py-2">
            {items.map((item, idx) => {
              const unitPrice = item.unitPrice ?? (item.product.salePrice || item.product.price);
              const totalPrice = unitPrice * item.quantity;
              return (
                <div key={idx} className="py-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-gray-100 dark:bg-carbon-800 shrink-0 border border-gray-200 dark:border-white/10">
                      <Image
                        src={item.product.images[0]}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-gray-900 dark:text-white truncate">
                        {item.product.name}
                      </p>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">
                        {item.selectedVariant || "Standard"} • Qty: {item.quantity}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-black text-gray-900 dark:text-white">
                      Rs. {totalPrice.toLocaleString()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pricing Totals */}
          <div className="space-y-2 pt-2">
            <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
              <span>Subtotal ({items.length} items):</span>
              <span className="font-bold text-gray-900 dark:text-white">Rs. {cartSubtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
              <span>Showroom Fitting (Saddar Rawalpindi):</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">FREE</span>
            </div>
            <div className="flex justify-between text-base font-black text-gray-900 dark:text-white pt-2 border-t border-gray-200 dark:border-white/10">
              <span>Total Calculated:</span>
              <span className="text-red-600 dark:text-red-500 text-xl font-black">Rs. {cartSubtotal.toLocaleString()}</span>
            </div>
          </div>

          {/* Primary 1-Click WhatsApp CTA */}
          <div className="pt-4 space-y-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-4 px-6 rounded-2xl bg-whatsapp hover:bg-whatsapp-hover text-white font-black text-sm uppercase tracking-wider flex items-center justify-center gap-3 shadow-whatsapp-glow transition-all hover:scale-[1.01]"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 shrink-0" aria-hidden="true">
                <path d={WHATSAPP_PATH} />
              </svg>
              <span>CONFIRM ORDER ON WHATSAPP</span>
            </a>

            <div className="text-center text-xs text-gray-500 dark:text-gray-400">
              ⚡ Connects directly to our shop staff • Cash on Delivery / Free Fitting
            </div>

            <div className="text-center pt-2">
              <a
                href={`tel:${BUSINESS_CONFIG.phoneRaw}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-600 dark:text-gray-300 hover:text-red-600 transition-colors"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Prefer to call? +92 312 5127096</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
