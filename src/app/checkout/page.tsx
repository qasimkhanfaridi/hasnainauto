"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { 
  ShieldCheck, 
  Car, 
  ArrowLeft,
  Lock,
  Sparkles,
  Truck,
  Phone,
  User,
  MapPin,
  CheckCircle2,
  Loader2
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useVehicle } from "@/context/VehicleContext";
import { createCartWhatsAppUrl } from "@/utils/whatsapp";

const WHATSAPP_PATH =
  "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z";

export default function CheckoutPage() {
  const { items, cartSubtotal, closeCart, clearCart } = useCart();
  const { selectedVehicle } = useVehicle();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [city, setCity] = useState("Rawalpindi");
  const [address, setAddress] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState<"delivery" | "pickup">("delivery");
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedOrderId, setCompletedOrderId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    closeCart();
  }, [closeCart]);

  if (items.length === 0 && !completedOrderId) {
    return (
      <div className="w-full bg-white dark:bg-carbon-950 min-h-screen py-16 text-gray-900 dark:text-gray-100 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-gray-50 dark:bg-carbon-900 border border-gray-200 dark:border-white/10 rounded-3xl p-8 text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-carbon-800 text-gray-500 flex items-center justify-center mx-auto">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-black text-gray-900 dark:text-white">Your Cart is Empty</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Select your car accessories and tap &quot;Cash on Delivery&quot; for instant dispatch.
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

  const handleCodSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!customerPhone.trim() || customerPhone.trim().length < 10) {
      setErrorMsg("Please enter a valid mobile number (e.g. 0312-5127096).");
      return;
    }

    if (deliveryMethod === "delivery" && !address.trim()) {
      setErrorMsg("Please enter your complete delivery address.");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        customerName: customerName.trim() || "Customer",
        customerPhone: customerPhone.trim(),
        city: deliveryMethod === "pickup" ? "Rawalpindi" : city,
        address: deliveryMethod === "pickup" ? "1st Floor, Azhar Shaheed Auto Market, Saddar" : address.trim(),
        deliveryMethod,
        vehicle: selectedVehicle ? {
          make: selectedVehicle.make,
          model: selectedVehicle.model,
          year: selectedVehicle.year,
        } : null,
        items: items.map(it => ({
          id: it.product.id,
          name: it.product.name,
          quantity: it.quantity,
          price: it.unitPrice || (it.product.salePrice || it.product.price),
          variant: it.selectedVariant,
          beam: it.beam,
          socket: it.socket,
        })),
        totalPrice: cartSubtotal,
      };

      const res = await fetch("https://api.hasnainauto.com/api/order/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Order placement failed");
      }

      setCompletedOrderId(data.orderId);
      clearCart();
    } catch (err: unknown) {
      console.error(err);
      setErrorMsg("Unable to process your order right now. Please call or chat via WhatsApp.");
    } finally {
      setIsSubmitting(false);
    }
  };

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
            <span>Fast On-Site Order API</span>
          </div>
        </div>

        {/* Main Card */}
        <div className="rounded-3xl bg-gray-50 dark:bg-carbon-900 border border-gray-200 dark:border-white/10 p-6 sm:p-8 shadow-sm space-y-6">
          {completedOrderId ? (
            /* Order Success State */
            <div className="text-center py-8 space-y-4">
              <div className="w-20 h-20 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center mx-auto border border-emerald-500/40 animate-in zoom-in">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div>
                <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                  Order Successfully Registered
                </div>
                <h1 className="text-3xl font-black text-gray-900 dark:text-white mt-1">
                  Order #{completedOrderId}
                </h1>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-2 max-w-md mx-auto">
                  Thank you! Your order has been dispatched directly to our Saddar showroom. Our representative will contact your phone ({customerPhone}) shortly to confirm tracking.
                </p>
              </div>

              <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="/shop"
                  className="px-6 py-3.5 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-bold text-xs uppercase tracking-wider"
                >
                  Return to Shop
                </Link>
              </div>
            </div>
          ) : (
            /* Order Form State */
            <>
              <div className="text-center space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/10 text-red-600 dark:text-red-400 text-xs font-bold uppercase tracking-wider border border-red-600/20">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>10-Second Quick Checkout</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tight">
                  Cash on Delivery Order
                </h1>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto">
                  Direct website order without leaving this page. Pay cash when package is delivered to your doorstep.
                </p>
              </div>

              {/* Vehicle Banner (if attached) */}
              {selectedVehicle && (
                <div className="p-3.5 rounded-2xl bg-white dark:bg-carbon-850 border border-gray-200 dark:border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-gray-800 dark:text-gray-200">
                    <Car className="w-4 h-4 text-red-600" />
                    <span>Vehicle: {selectedVehicle.make} {selectedVehicle.model} {selectedVehicle.year || ""}</span>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                    Fitment Attached
                  </span>
                </div>
              )}

              {/* Items Summary */}
              <div className="divide-y divide-gray-200 dark:divide-white/10 border-y border-gray-200 dark:border-white/10 py-2">
                {items.map((item, idx) => {
                  const unitPrice = item.unitPrice ?? (item.product.salePrice || item.product.price);
                  const totalPrice = unitPrice * item.quantity;
                  return (
                    <div key={idx} className="py-2.5 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-gray-100 dark:bg-carbon-800 shrink-0 border border-gray-200 dark:border-white/10">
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
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
                  <span>Subtotal ({items.length} items):</span>
                  <span className="font-bold text-gray-900 dark:text-white">Rs. {cartSubtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
                  <span>Fitting at Saddar Showroom:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">FREE</span>
                </div>
                <div className="flex justify-between text-base font-black text-gray-900 dark:text-white pt-2 border-t border-gray-200 dark:border-white/10">
                  <span>Total Payable:</span>
                  <span className="text-red-600 dark:text-red-500 text-xl font-black">Rs. {cartSubtotal.toLocaleString()}</span>
                </div>
              </div>

              {/* Form Inputs */}
              <form onSubmit={handleCodSubmit} className="space-y-4 pt-2">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod("delivery")}
                    className={`p-2.5 rounded-xl border text-center transition-all font-bold ${
                      deliveryMethod === "delivery"
                        ? "bg-red-50 dark:bg-red-950/30 border-red-600 text-red-600"
                        : "bg-white dark:bg-carbon-850 border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400"
                    }`}
                  >
                    🚚 Courier Delivery (COD)
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod("pickup")}
                    className={`p-2.5 rounded-xl border text-center transition-all font-bold ${
                      deliveryMethod === "pickup"
                        ? "bg-red-50 dark:bg-red-950/30 border-red-600 text-red-600"
                        : "bg-white dark:bg-carbon-850 border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400"
                    }`}
                  >
                    🏬 Store Pickup (Saddar)
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                      Mobile Number <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                      <input
                        type="tel"
                        required
                        placeholder="0312-XXXXXXX"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="w-full h-10 pl-9 pr-3 bg-white dark:bg-carbon-850 border border-gray-300 dark:border-white/15 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:border-red-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                      Your Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        placeholder="e.g. Usman Ali"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full h-10 pl-9 pr-3 bg-white dark:bg-carbon-850 border border-gray-300 dark:border-white/15 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:border-red-600"
                      />
                    </div>
                  </div>
                </div>

                {deliveryMethod === "delivery" && (
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-1">
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                        City
                      </label>
                      <select
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full h-10 px-2.5 bg-white dark:bg-carbon-850 border border-gray-300 dark:border-white/15 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:border-red-600"
                      >
                        <option value="Rawalpindi">Rawalpindi</option>
                        <option value="Islamabad">Islamabad</option>
                        <option value="Lahore">Lahore</option>
                        <option value="Karachi">Karachi</option>
                        <option value="Peshawar">Peshawar</option>
                        <option value="Faisalabad">Faisalabad</option>
                        <option value="Other">Other City</option>
                      </select>
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                        Delivery Address <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                        <input
                          type="text"
                          required
                          placeholder="House / Street / Sector"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          className="w-full h-10 pl-9 pr-3 bg-white dark:bg-carbon-850 border border-gray-300 dark:border-white/15 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:border-red-600"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {errorMsg && (
                  <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 text-xs">
                    {errorMsg}
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 px-6 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-red-glow transition-all hover:scale-[1.01] disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Placing Order via Direct API...</span>
                    </>
                  ) : (
                    <>
                      <Truck className="w-5 h-5 shrink-0" />
                      <span>PLACE CASH ON DELIVERY ORDER</span>
                    </>
                  )}
                </button>
              </form>

              {/* Or Alternative: WhatsApp */}
              <div className="pt-2 border-t border-gray-200 dark:border-white/10 text-center space-y-2">
                <p className="text-[11px] text-gray-400">Prefer to order or ask questions on WhatsApp instead?</p>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-whatsapp/10 border border-whatsapp/30 hover:bg-whatsapp/20 text-emerald-600 font-bold text-xs uppercase transition-all"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 shrink-0" aria-hidden="true">
                    <path d={WHATSAPP_PATH} />
                  </svg>
                  <span>Open in WhatsApp</span>
                </a>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
