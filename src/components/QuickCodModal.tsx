"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  X,
  CheckCircle2,
  Car,
  ArrowRight,
  AlertCircle,
  Store,
  Truck,
  Banknote
} from "lucide-react";
import { useVehicle } from "@/context/VehicleContext";
import { formatRs, inertOutside, lockScroll, trapTab } from "@/utils/dialog";
import { deliveryFeeFor, deliveryFeeLabel, FREE_DELIVERY_NOTE } from "@/utils/delivery";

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

const CITIES: { value: string; label: string }[] = [
  { value: "Rawalpindi", label: "Rawalpindi" },
  { value: "Islamabad", label: "Islamabad" },
  { value: "Lahore", label: "Lahore" },
  { value: "Karachi", label: "Karachi" },
  { value: "Peshawar", label: "Peshawar" },
  { value: "Faisalabad", label: "Faisalabad" },
  { value: "Other", label: "Other City" },
];

/**
 * QUICK CASH ON DELIVERY modal (Night Showroom shell, 2026-12-07): dark frame,
 * bright well body. Order logic is unchanged: same validation, same payload,
 * same POST to the order Worker.
 */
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

  const rootRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Dialog behaviour: scroll lock, rest of the page inert, focus in, Escape closes.
  useEffect(() => {
    if (!isOpen) return;
    const opener = document.activeElement as HTMLElement | null;
    const releaseScroll = lockScroll();
    const releaseInert = inertOutside(rootRef.current);
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setCompletedOrderId(null);
        setErrorMsg("");
        onCloseRef.current();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      releaseScroll();
      releaseInert();
      if (opener && opener !== document.body && document.contains(opener)) opener.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  // Delivery charge (free from Rs 3,000, otherwise Rs 250; pickup is free) and what the customer pays.
  // totalPrice stays the items total: it is what the order sent to the shop carries.
  const deliveryFee = deliveryFeeFor(totalPrice, deliveryMethod);
  const totalPayable = totalPrice + deliveryFee;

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
        // The items total, as before: the delivery charge is NOT added here, so the order the
        // shop receives is unchanged and the charge cannot be counted twice. The customer sees
        // the charge and the total payable in this box.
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

  // Which field the current error belongs to (display only: outlines that field).
  const phoneError = errorMsg.startsWith("Please enter a valid mobile number");
  const addressError = errorMsg === "Please provide your delivery address.";

  return (
    <div ref={rootRef} className="ns-mwrap">
      <div className="ns-mwrap__scrim ns-backdrop" aria-hidden="true" />
      <div
        ref={dialogRef}
        className="ns-modal ns-mdialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ns-cod-title"
        onKeyDown={(e) => trapTab(e, dialogRef.current)}
      >
        <div className="ns-sheet__hd">
          <h2 id="ns-cod-title">{completedOrderId ? "Order confirmed" : "Cash on Delivery"}</h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={resetAndClose}
            className="ns-icon-btn ns-sheet__x"
            aria-label="Close"
          >
            <X className="ns-i" aria-hidden="true" />
          </button>
        </div>

        <div className="ns-sheet__body ns-mdialog__body">
          {completedOrderId ? (
            /* Success State */
            <div className="ns-done" role="status">
              <span className="ns-halo ns-halo--ok" aria-hidden="true">
                <CheckCircle2 className="ns-i" />
              </span>
              <p className="ns-label">Order placed</p>
              <b className="ns-done__id">Order #{completedOrderId}</b>
              <p className="ns-done__txt">
                Your order has been directly submitted to our Saddar showroom. Our representative will contact your
                phone number to verify and dispatch your items.
              </p>

              <dl className="ns-kv ns-card">
                <div>
                  <dt>{deliveryMethod === "pickup" ? "Total payable at the showroom" : "Total payable on delivery"}</dt>
                  <dd className="ns-num">Rs {formatRs(totalPayable)}</dd>
                </div>
                <div>
                  <dt>Contact number</dt>
                  <dd>{customerPhone}</dd>
                </div>
              </dl>

              <button type="button" onClick={resetAndClose} className="ns-btn ns-btn--ink ns-btn--block">
                Done, continue shopping
              </button>
            </div>
          ) : (
            /* Order Form State */
            <form onSubmit={handleSubmit} className="ns-form">
              {/* Order Items Preview */}
              <div className="ns-card ns-mini">
                <div className="ns-mini__hd">
                  <span className="ns-label">Items in order ({items.length})</span>
                  <span className="ns-num ns-mini__total">Rs {formatRs(totalPrice)}</span>
                </div>
                <ul className="ns-mini__list">
                  {items.map((it, idx) => (
                    <li key={idx}>
                      <span className="ns-mini__name">
                        {it.name}
                        {(it.variant || it.beam || it.socket) && (
                          <small> ({[it.variant, it.beam, it.socket].filter(Boolean).join(" · ")})</small>
                        )}
                      </span>
                      <span className="ns-mini__qty">Qty {it.quantity}</span>
                    </li>
                  ))}
                </ul>
                {selectedVehicle && (
                  <p className="ns-mini__car">
                    <Car className="ns-i" aria-hidden="true" />
                    <span>
                      Fitment: <strong>{selectedVehicle.make} {selectedVehicle.model} {selectedVehicle.year || ""}</strong>
                    </span>
                  </p>
                )}
                {/* Delivery charge and the amount to pay; both follow the Delivery choice below. */}
                <dl className="ns-mini__sum">
                  <div>
                    <dt>
                      {deliveryMethod === "pickup" ? "Store pickup" : "Delivery"}
                      {deliveryFee > 0 && <small>{FREE_DELIVERY_NOTE}</small>}
                    </dt>
                    <dd>{deliveryFeeLabel(deliveryFee)}</dd>
                  </div>
                  <div className="ns-mini__pay">
                    <dt>Total payable</dt>
                    <dd>Rs {formatRs(totalPayable)}</dd>
                  </div>
                </dl>
              </div>

              {/* Delivery Choice */}
              <fieldset className="ns-choice">
                <legend className="ns-label">Delivery</legend>
                <label className={`ns-radio${deliveryMethod === "delivery" ? " is-on" : ""}`}>
                  <input
                    type="radio"
                    name="ns-cod-method"
                    checked={deliveryMethod === "delivery"}
                    onChange={() => setDeliveryMethod("delivery")}
                  />
                  <Truck className="ns-i" aria-hidden="true" />
                  <span>Home Delivery (COD)</span>
                </label>
                <label className={`ns-radio${deliveryMethod === "pickup" ? " is-on" : ""}`}>
                  <input
                    type="radio"
                    name="ns-cod-method"
                    checked={deliveryMethod === "pickup"}
                    onChange={() => setDeliveryMethod("pickup")}
                  />
                  <Store className="ns-i" aria-hidden="true" />
                  <span>Store Pickup (Free Fitting)</span>
                </label>
              </fieldset>

              {/* Phone */}
              <div className="ns-field">
                <label htmlFor="ns-cod-phone">
                  Phone / Mobile Number <span aria-hidden="true">*</span>
                </label>
                <input
                  id="ns-cod-phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  placeholder="0312-5127096"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className={`ns-input${phoneError ? " is-error" : ""}`}
                  aria-invalid={phoneError || undefined}
                  aria-describedby={phoneError ? "ns-cod-err" : undefined}
                />
              </div>

              {/* Name */}
              <div className="ns-field">
                <label htmlFor="ns-cod-name">Your Name</label>
                <input
                  id="ns-cod-name"
                  type="text"
                  autoComplete="name"
                  placeholder="e.g. Usman Ali"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="ns-input"
                />
              </div>

              {/* Address & City (if delivery) */}
              {deliveryMethod === "delivery" && (
                <div className="ns-form__two ns-form__two--city">
                  <div className="ns-field">
                    <label htmlFor="ns-cod-city">City</label>
                    <select
                      id="ns-cod-city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="ns-select"
                    >
                      {CITIES.map((c) => (
                        <option key={c.value} value={c.value}>{c.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="ns-field">
                    <label htmlFor="ns-cod-address">
                      Delivery Address <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="ns-cod-address"
                      type="text"
                      required
                      autoComplete="street-address"
                      placeholder="House / Street / Sector"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className={`ns-input${addressError ? " is-error" : ""}`}
                      aria-invalid={addressError || undefined}
                      aria-describedby={addressError ? "ns-cod-err" : undefined}
                    />
                  </div>
                </div>
              )}

              {errorMsg && (
                <p className="ns-error ns-error--box" id="ns-cod-err" role="alert">
                  <AlertCircle className="ns-i" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </p>
              )}

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="ns-btn ns-btn--primary ns-btn--tail ns-btn--block ns-btn--lg"
              >
                {isSubmitting ? "Please wait" : "Confirm & place order (COD)"}
                <ArrowRight className="ns-i" aria-hidden="true" />
              </button>

              <p className="ns-form__note">
                <Banknote className="ns-i" aria-hidden="true" />
                <span>Pay cash when the parcel arrives</span>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
