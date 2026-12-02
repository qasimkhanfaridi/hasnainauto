"use client";

import React, { useState } from "react";
import { 
  X, 
  CheckCircle2, 
  Truck, 
  Car, 
  ShieldCheck, 
  Loader2, 
  MapPin, 
  Phone, 
  User
} from "lucide-react";
import { useVehicle } from "@/context/VehicleContext";

export interface CodOrderItem {
  id: string;
  name: string;
  image: string;
  quantity: number;
  price: number;
  variant?: string;
  beam?: string;
  socket?: string;
}

interface QuickCodModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CodOrderItem[];
  totalPrice: number;
  onOrderSuccess?: (orderId: string) => void;
}

export const QuickCodModal: React.FC<QuickCodModalProps> = ({
  isOpen,
  onClose,
  items,
  totalPrice,
  onOrderSuccess
}) => {
  const { selectedVehicle } = useVehicle();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [city, setCity] = useState("Rawalpindi");
  const [address, setAddress] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState<"delivery" | "pickup">("delivery");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [completedOrderId, setCompletedOrderId] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!customerPhone.trim() || customerPhone.trim().length < 10) {
      setErrorMsg("Please enter a valid mobile number (e.g. 0312-5127096) for delivery.");
      return;
    }

    if (deliveryMethod === "delivery" && !address.trim()) {
      setErrorMsg("Please provide your delivery address.");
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
          year: selectedVehicle.year
        } : null,
        items: items.map(it => ({
          id: it.id,
          name: it.name,
          quantity: it.quantity,
          price: it.price,
          variant: it.variant,
          beam: it.beam,
          socket: it.socket,
        })),
        totalPrice,
      };

      const res = await fetch("https://api.hasnainauto.com/api/order/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to submit order");
      }

      setCompletedOrderId(data.orderId);
      if (onOrderSuccess) onOrderSuccess(data.orderId);
    } catch (err: unknown) {
      console.error(err);
      setErrorMsg("Unable to process your order. Please check your connection or call us directly.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setCompletedOrderId(null);
    setErrorMsg("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-carbon-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-3xl bg-white dark:bg-carbon-900 border border-gray-200 dark:border-white/10 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-gray-200 dark:border-white/10 flex items-center justify-between bg-gray-50/50 dark:bg-carbon-850">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-red-600/10 text-red-600 font-bold text-xs uppercase tracking-wider">
              Fast COD
            </span>
            <h3 className="text-base font-black text-gray-900 dark:text-white uppercase tracking-tight">
              {completedOrderId ? "Order Confirmed!" : "Quick Cash on Delivery"}
            </h3>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="p-1.5 rounded-full text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {completedOrderId ? (
            /* Success State */
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center mx-auto border border-emerald-500/40">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div>
                <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                  Order Successfully Placed!
                </div>
                <h4 className="text-2xl font-black text-gray-900 dark:text-white mt-1">
                  Order #{completedOrderId}
                </h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 max-w-sm mx-auto">
                  Your order has been directly submitted to our Saddar showroom. Our representative will contact your phone number to verify and dispatch your items.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 dark:bg-carbon-800 border border-gray-200 dark:border-white/10 text-left space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-500">Total Payable on Delivery:</span>
                  <span className="font-bold text-gray-900 dark:text-white">Rs. {totalPrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Contact Number:</span>
                  <span className="font-bold text-gray-900 dark:text-white">{customerPhone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Estimated Delivery:</span>
                  <span className="font-bold text-emerald-600">24 – 48 Hours</span>
                </div>
              </div>

              <button
                type="button"
                onClick={resetAndClose}
                className="w-full py-3.5 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-bold text-xs uppercase tracking-wider hover:opacity-90 transition-opacity"
              >
                Done / Continue Shopping
              </button>
            </div>
          ) : (
            /* Order Form State */
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Order Items Preview */}
              <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-carbon-800 border border-gray-200 dark:border-white/10 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  <span>Items in Order ({items.length})</span>
                  <span className="text-red-600 dark:text-red-400 font-black">
                    Rs. {totalPrice.toLocaleString()}
                  </span>
                </div>
                <div className="divide-y divide-gray-200 dark:divide-white/10 max-h-32 overflow-y-auto">
                  {items.map((it, idx) => (
                    <div key={idx} className="py-1.5 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-bold text-gray-900 dark:text-white truncate">{it.name}</span>
                        {it.variant && <span className="text-[10px] text-gray-400">({it.variant})</span>}
                      </div>
                      <span className="text-gray-500 shrink-0">Qty: {it.quantity}</span>
                    </div>
                  ))}
                </div>
                {selectedVehicle && (
                  <div className="pt-2 border-t border-gray-200 dark:border-white/10 flex items-center gap-1.5 text-[11px] text-gray-600 dark:text-gray-300">
                    <Car className="w-3.5 h-3.5 text-red-600" />
                    <span>Fitment: <strong>{selectedVehicle.make} {selectedVehicle.model} {selectedVehicle.year || ""}</strong></span>
                  </div>
                )}
              </div>

              {/* Delivery Choice */}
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
                  🚚 Home Delivery (COD)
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
                  🏬 Store Pickup (Free Fitting)
                </button>
              </div>

              {/* Input Fields */}
              <div className="space-y-3">
                {/* Phone */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                    Phone / Mobile Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                    <input
                      type="tel"
                      required
                      placeholder="0312-5127096"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full h-10 pl-9 pr-3 bg-white dark:bg-carbon-850 border border-gray-300 dark:border-white/15 rounded-xl text-xs text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-red-600"
                    />
                  </div>
                </div>

                {/* Name */}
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
                      className="w-full h-10 pl-9 pr-3 bg-white dark:bg-carbon-850 border border-gray-300 dark:border-white/15 rounded-xl text-xs text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-red-600"
                    />
                  </div>
                </div>

                {/* Address & City (if delivery) */}
                {deliveryMethod === "delivery" && (
                  <div className="space-y-2">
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
                            className="w-full h-10 pl-9 pr-3 bg-white dark:bg-carbon-850 border border-gray-300 dark:border-white/15 rounded-xl text-xs text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-red-600"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 text-xs">
                  {errorMsg}
                </div>
              )}

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-red-glow transition-all disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing Order...</span>
                  </>
                ) : (
                  <>
                    <Truck className="w-4 h-4" />
                    <span>CONFIRM & PLACE ORDER (COD)</span>
                  </>
                )}
              </button>

              <div className="text-center text-[10px] text-gray-400 flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>Pay cash when package arrives • 100% Guaranteed Fitment</span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
