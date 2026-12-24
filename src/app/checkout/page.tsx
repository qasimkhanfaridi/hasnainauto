"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Car,
  ArrowRight,
  ShoppingCart,
  CheckCircle2,
  AlertCircle,
  Banknote,
  ChevronDown,
  Store,
  Truck
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useVehicle } from "@/context/VehicleContext";
import { createCartWhatsAppUrl } from "@/utils/whatsapp";
import { WhatsAppIcon } from "@/components/ui/icons";
import { formatRs } from "@/utils/dialog";
import { deliveryFeeFor, deliveryFeeLabel, FREE_DELIVERY_NOTE } from "@/utils/delivery";

const CITIES: { value: string; label: string }[] = [
  { value: "Rawalpindi", label: "Rawalpindi" },
  { value: "Islamabad", label: "Islamabad" },
  { value: "Lahore", label: "Lahore" },
  { value: "Karachi", label: "Karachi" },
  { value: "Peshawar", label: "Peshawar" },
  { value: "Faisalabad", label: "Faisalabad" },
  { value: "Other", label: "Other City" },
];

const PICKUP_ADDRESS = "1st Floor, Azhar Shaheed Auto Market, Saddar";

const PHONE_ERROR = "Please enter a valid mobile number (e.g. 0312-5127096).";
const ADDRESS_ERROR = "Please enter your complete delivery address.";

/** Dark title bar shared by every state of the page (spec section 6, "Checkout"). */
const CheckoutTitle: React.FC<{ title: React.ReactNode; meta: string; steps?: boolean }> = ({ title, meta, steps = true }) => (
  <header className="ns-pagehd">
    <div className="ns-wrap">
      <nav aria-label="Breadcrumb">
        <ol className="ns-crumbs">
          <li><Link href="/">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href="/shop">Shop</Link></li>
          <li aria-hidden="true">/</li>
          <li><span aria-current="page">Checkout</span></li>
        </ol>
      </nav>
      <h1 className="ns-h1">{title}</h1>
      <i className="ns-drl" aria-hidden="true" />
      <p className="ns-pagehd__meta">{meta}</p>
      {steps && (
        <ol className="ns-steps ns-co__steps" aria-label="How ordering works">
          <li><b className="ns-chrome">1</b><span>Order</span></li>
          <li><b className="ns-chrome">2</b><span>We call to confirm</span></li>
          <li><b className="ns-chrome">3</b><span>Pay on delivery</span></li>
        </ol>
      )}
    </div>
  </header>
);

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

  // Phones: the order summary is one row above the form until opened.
  const [summaryOpen, setSummaryOpen] = useState(false);

  useEffect(() => {
    closeCart();
  }, [closeCart]);

  if (items.length === 0 && !completedOrderId) {
    return (
      <div className="ns-page">
        <CheckoutTitle title="Checkout" meta="Cash on Delivery all over Pakistan" steps={false} />
        <section className="ns-well ns-co-well">
          <div className="ns-wrap">
            <div className="ns-empty">
              <span className="ns-halo" aria-hidden="true">
                <ShoppingCart className="ns-i" />
              </span>
              <b>Your cart is empty</b>
              <p>Add products to your cart, then come back here to order with Cash on Delivery.</p>
              <Link href="/shop" className="ns-btn ns-btn--primary">
                Browse Products
              </Link>
            </div>
          </div>
        </section>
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
        // The items total, as before: the delivery charge is NOT added here, so the order the
        // shop receives is unchanged and the charge cannot be counted twice. The customer sees
        // the charge and the total payable in the order summary on this page.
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
    deliveryMethod,
  });

  // Delivery charge (free from Rs 3,000, otherwise Rs 250; pickup is free) and what the customer pays.
  const deliveryFee = deliveryFeeFor(cartSubtotal, deliveryMethod);
  const totalPayable = cartSubtotal + deliveryFee;

  // Display only: which field the current message belongs to.
  const phoneError = errorMsg === PHONE_ERROR;
  const addressError = errorMsg === ADDRESS_ERROR;
  const generalError = errorMsg && !phoneError && !addressError ? errorMsg : "";

  if (completedOrderId) {
    /* Order Success State */
    return (
      <div className="ns-page">
        <CheckoutTitle title={<>Order <em>placed</em></>} meta={`Order #${completedOrderId}`} />
        <section className="ns-well ns-co-well">
          <div className="ns-wrap">
            <div className="ns-done" role="status">
              <span className="ns-halo ns-halo--ok" aria-hidden="true">
                <CheckCircle2 className="ns-i" />
              </span>
              <p className="ns-label">Order successfully registered</p>
              <b className="ns-done__id">Order #{completedOrderId}</b>
              <p className="ns-done__txt">
                Thank you! Your order has been sent directly to our Saddar showroom. Our representative will call your
                phone ({customerPhone}) shortly to confirm it.
              </p>
              <Link href="/shop" className="ns-btn ns-btn--ink">
                Return to Shop
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const lineCount = items.length;

  return (
    <div className="ns-page">
      <CheckoutTitle title="Checkout" meta="Cash on Delivery all over Pakistan" />

      <section className="ns-well ns-co-well">
        <div className="ns-wrap ns-co">
          {/* ============ order summary: dark console panel ============ */}
          <aside className="ns-panel ns-co__sum" aria-label="Order summary">
            <button
              type="button"
              className="ns-co__sumrow"
              aria-expanded={summaryOpen}
              aria-controls="ns-co-sumbody"
              onClick={() => setSummaryOpen((o) => !o)}
            >
              <span className="ns-co__sumlabel">Order summary ({lineCount})</span>
              <span className="ns-co__sumtotal">Rs {formatRs(totalPayable)}</span>
              <ChevronDown className="ns-i" aria-hidden="true" />
            </button>

            <div id="ns-co-sumbody" className={`ns-co__sumbody${summaryOpen ? " is-open" : ""}`}>
              <h2 className="ns-h3 ns-co__sumhd">Order summary</h2>

              {selectedVehicle && (
                <p className="ns-co__car">
                  <Car className="ns-i" aria-hidden="true" />
                  <span>
                    {selectedVehicle.make} {selectedVehicle.model} {selectedVehicle.year || ""}
                  </span>
                  <span className="ns-co__attached">Fitment attached</span>
                </p>
              )}

              <ul className="ns-co__lines">
                {items.map((item, idx) => {
                  const unitPrice = item.unitPrice ?? (item.product.salePrice || item.product.price);
                  const totalPrice = unitPrice * item.quantity;
                  return (
                    <li key={idx}>
                      <span className="ns-plate ns-co__plate">
                        <Image src={item.product.images[0]} alt="" fill sizes="56px" />
                      </span>
                      <span className="ns-co__lname">
                        {item.product.name}
                        <small>
                          {[item.selectedVariant || "Standard", item.beam, item.socket].filter(Boolean).join(" · ")} · Qty {item.quantity}
                        </small>
                      </span>
                      <span className="ns-co__lprice">Rs {formatRs(totalPrice)}</span>
                    </li>
                  );
                })}
              </ul>

              <dl className="ns-co__totals">
                <div>
                  <dt>Subtotal ({lineCount} {lineCount === 1 ? "item" : "items"})</dt>
                  <dd>Rs {formatRs(cartSubtotal)}</dd>
                </div>
                {/* Free fitting is only for showroom pickup (owner, 2026-12-07) */}
                {deliveryMethod === "pickup" && (
                  <div>
                    <dt>Fitting at Saddar Showroom</dt>
                    <dd>Free</dd>
                  </div>
                )}
                {deliveryMethod === "delivery" && (
                  <div>
                    <dt>
                      Delivery
                      {deliveryFee > 0 && <small>{FREE_DELIVERY_NOTE}</small>}
                    </dt>
                    <dd>{deliveryFeeLabel(deliveryFee)}</dd>
                  </div>
                )}
                <div className="ns-co__grand">
                  <dt>Total payable</dt>
                  <dd>Rs {formatRs(totalPayable)}</dd>
                </div>
              </dl>

              <div className="ns-co__deskonly">
                {generalError && (
                  <p className="ns-error ns-error--box" role="alert">
                    <AlertCircle className="ns-i" aria-hidden="true" />
                    <span>{generalError}</span>
                  </p>
                )}
                <button
                  type="submit"
                  form="ns-checkout"
                  disabled={isSubmitting}
                  className="ns-btn ns-btn--primary ns-btn--tail ns-btn--block ns-btn--lg"
                >
                  {isSubmitting ? "Please wait" : "Place order"}
                  <ArrowRight className="ns-i" aria-hidden="true" />
                </button>
              </div>

              <p className="ns-co__note">
                <Banknote className="ns-i" aria-hidden="true" />
                <span>Cash on Delivery all over Pakistan</span>
              </p>
            </div>
          </aside>

          {/* ============ the form, in the well ============ */}
          <form id="ns-checkout" onSubmit={handleCodSubmit} className="ns-form ns-co__form">
            {(phoneError || addressError) && (
              <div className="ns-co__errsum" role="alert">
                <p className="ns-error">
                  <AlertCircle className="ns-i" aria-hidden="true" />
                  <span>Please check this before placing the order:</span>
                </p>
                <ul>
                  <li>
                    <a href={phoneError ? "#ns-co-phone" : "#ns-co-address"}>{errorMsg}</a>
                  </li>
                </ul>
              </div>
            )}

            <fieldset className="ns-co__grp">
              <legend className="ns-grp-hd">Contact</legend>
              <div className="ns-form__two">
                <div className="ns-field">
                  <label htmlFor="ns-co-phone">
                    Mobile Number <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="ns-co-phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    placeholder="0312-XXXXXXX"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className={`ns-input${phoneError ? " is-error" : ""}`}
                    aria-invalid={phoneError || undefined}
                    aria-describedby={phoneError ? "ns-co-phone-err" : undefined}
                  />
                  {phoneError && (
                    <p className="ns-error" id="ns-co-phone-err">
                      <AlertCircle className="ns-i" aria-hidden="true" />
                      <span>{errorMsg}</span>
                    </p>
                  )}
                </div>

                <div className="ns-field">
                  <label htmlFor="ns-co-name">Your Name</label>
                  <input
                    id="ns-co-name"
                    type="text"
                    autoComplete="name"
                    placeholder="e.g. Usman Ali"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="ns-input"
                  />
                </div>
              </div>
            </fieldset>

            <fieldset className="ns-co__grp">
              <legend className="ns-grp-hd">Delivery address</legend>
              <div className="ns-choice ns-choice--two" role="radiogroup" aria-label="Delivery method">
                <label className={`ns-radio${deliveryMethod === "delivery" ? " is-on" : ""}`}>
                  <input
                    type="radio"
                    name="ns-co-method"
                    checked={deliveryMethod === "delivery"}
                    onChange={() => setDeliveryMethod("delivery")}
                  />
                  <Truck className="ns-i" aria-hidden="true" />
                  <span>Courier Delivery (COD)</span>
                </label>
                <label className={`ns-radio${deliveryMethod === "pickup" ? " is-on" : ""}`}>
                  <input
                    type="radio"
                    name="ns-co-method"
                    checked={deliveryMethod === "pickup"}
                    onChange={() => setDeliveryMethod("pickup")}
                  />
                  <Store className="ns-i" aria-hidden="true" />
                  <span>Store Pickup (Saddar)</span>
                </label>
              </div>

              {deliveryMethod === "delivery" ? (
                <div className="ns-form__two ns-form__two--city">
                  <div className="ns-field">
                    <label htmlFor="ns-co-city">City</label>
                    <select
                      id="ns-co-city"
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
                    <label htmlFor="ns-co-address">
                      Delivery Address <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="ns-co-address"
                      type="text"
                      required
                      autoComplete="street-address"
                      placeholder="House / Street / Sector"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className={`ns-input${addressError ? " is-error" : ""}`}
                      aria-invalid={addressError || undefined}
                      aria-describedby={addressError ? "ns-co-address-err" : undefined}
                    />
                    {addressError && (
                      <p className="ns-error" id="ns-co-address-err">
                        <AlertCircle className="ns-i" aria-hidden="true" />
                        <span>{errorMsg}</span>
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <p className="ns-co__pickup">
                  <Store className="ns-i" aria-hidden="true" />
                  <span>Pick up from {PICKUP_ADDRESS}, Rawalpindi.</span>
                </p>
              )}
            </fieldset>

            <fieldset className="ns-co__grp">
              <legend className="ns-grp-hd">Payment</legend>
              <div className="ns-radio is-on ns-co__pay">
                <Banknote className="ns-i" aria-hidden="true" />
                <span>
                  <b>Cash on Delivery</b>
                  <small>Pay cash when your order is handed to you.</small>
                </span>
              </div>
            </fieldset>

            <div className="ns-co__phoneonly">
              {generalError && (
                <p className="ns-error ns-error--box" role="alert">
                  <AlertCircle className="ns-i" aria-hidden="true" />
                  <span>{generalError}</span>
                </p>
              )}
              <button
                type="submit"
                disabled={isSubmitting}
                className="ns-btn ns-btn--primary ns-btn--tail ns-btn--block ns-btn--lg"
              >
                {isSubmitting ? "Please wait" : "Place order"}
                <ArrowRight className="ns-i" aria-hidden="true" />
              </button>
            </div>

            {/* Or Alternative: WhatsApp */}
            <div className="ns-co__wa">
              <p>Prefer to order or ask questions on WhatsApp instead?</p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ns-btn ns-btn--wa"
              >
                <WhatsAppIcon className="ns-i ns-i--f" />
                Open in WhatsApp
              </a>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
