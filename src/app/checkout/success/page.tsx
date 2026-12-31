"use client";

import React, { useEffect, useState, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Phone,
  MapPin,
  Car,
  ShoppingCart,
  ArrowRight,
  Banknote,
  CreditCard,
  Smartphone
} from "lucide-react";
import { Order } from "@/types/order";
import { getOrderById } from "@/utils/orderStorage";
import { BUSINESS_CONFIG } from "@/config/business";
import { createOrderConfirmationWhatsAppUrl } from "@/utils/whatsapp";
import { deliveryChargeText } from "@/utils/delivery";
import { WhatsAppIcon } from "@/components/ui/icons";
import { formatRs } from "@/utils/dialog";

/** Dark title bar (spec section 6). */
const SuccessTitle: React.FC<{ title: React.ReactNode; meta?: React.ReactNode }> = ({ title, meta }) => (
  <header className="ns-pagehd">
    <div className="ns-wrap">
      <nav aria-label="Breadcrumb">
        <ol className="ns-crumbs">
          <li><Link href="/">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><span aria-current="page">Order</span></li>
        </ol>
      </nav>
      <h1 className="ns-h1">{title}</h1>
      <i className="ns-drl" aria-hidden="true" />
      {meta && <p className="ns-pagehd__meta">{meta}</p>}
    </div>
  </header>
);

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("id");
  const [order, setOrder] = useState<Order | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (orderId) {
      const found = getOrderById(orderId);
      setOrder(found);
    }
    setLoaded(true);
  }, [orderId]);

  if (!loaded) {
    return (
      <div className="ns-page">
        <SuccessTitle title="Your order" />
        <section className="ns-well ns-co-well">
          <div className="ns-wrap">
            <p className="ns-empty" role="status">Loading order details...</p>
          </div>
        </section>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="ns-page">
        <SuccessTitle title="Your order" />
        <section className="ns-well ns-co-well">
          <div className="ns-wrap">
            <div className="ns-empty">
              <span className="ns-halo" aria-hidden="true">
                <ShoppingCart className="ns-i" />
              </span>
              <b>Order details not found</b>
              <p>
                We couldn&apos;t find this specific order on your device. It may have already been dispatched or placed on
                another device.
              </p>
              <Link href="/shop" className="ns-btn ns-btn--primary">
                Return to Store
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const whatsappUrl = createOrderConfirmationWhatsAppUrl(order);

  return (
    <div className="ns-page">
      <SuccessTitle
        title={<>Thank you for your <em>order</em></>}
        meta={
          <>
            Your order <strong className="ns-os__id">#{order.orderId}</strong> has been registered. Our Saddar showroom
            team is preparing your package.
          </>
        }
      />

      <section className="ns-well ns-co-well">
        <div className="ns-wrap ns-os">
          {/* Confirmation + the two actions: send to WhatsApp, call */}
          <div className="ns-done ns-os__top">
            <span className="ns-halo ns-halo--ok" aria-hidden="true">
              <CheckCircle2 className="ns-i" />
            </span>
            <p className="ns-label">Order confirmed &amp; received</p>
            <b className="ns-done__id">Order #{order.orderId}</b>
            <div className="ns-os__acts">
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="ns-btn ns-btn--wa">
                <WhatsAppIcon className="ns-i ns-i--f" />
                Send order copy to WhatsApp
              </a>
              <a href={`tel:${BUSINESS_CONFIG.phoneRaw}`} className="ns-btn ns-btn--ghost">
                <Phone className="ns-i" aria-hidden="true" />
                Call showroom: {BUSINESS_CONFIG.phone}
              </a>
            </div>
          </div>

          {/* Payment & Delivery Summary */}
          <div className="ns-os__two">
            <div className="ns-card ns-os__box">
              <p className="ns-label ns-os__boxhd">
                {order.payment.method === "cod" && <Banknote className="ns-i" aria-hidden="true" />}
                {order.payment.method === "bank" && <CreditCard className="ns-i" aria-hidden="true" />}
                {order.payment.method === "jazzcash" && <Smartphone className="ns-i" aria-hidden="true" />}
                Payment method
              </p>
              <p className="ns-os__val">{order.payment.methodTitle}</p>
              {order.payment.transactionId && (
                <p className="ns-os__tid">
                  TID / Reference: <strong>{order.payment.transactionId}</strong>
                </p>
              )}
              <p className="ns-os__small">
                {order.payment.method === "cod"
                  ? "Pay cash directly to the courier agent upon arrival."
                  : "Payment verified by our Saddar accounts team before dispatch."}
              </p>
            </div>

            <div className="ns-card ns-os__box">
              <p className="ns-label ns-os__boxhd">
                <MapPin className="ns-i" aria-hidden="true" />
                Delivery option
              </p>
              <p className="ns-os__val">
                {order.customer.deliveryType === "pickup" ? "Saddar Store Pickup (FREE)" : `Courier Delivery to ${order.customer.city}`}
              </p>
              <p className="ns-os__txt">{order.customer.address}</p>
              <p className="ns-os__small">
                Contact: {order.customer.fullName} ({order.customer.phone})
              </p>
            </div>
          </div>

          {/* Attached Car Model */}
          {order.vehicle && (
            <div className="ns-card ns-os__box ns-os__car">
              <Car className="ns-i" aria-hidden="true" />
              <div>
                <p className="ns-label">Vehicle</p>
                <p className="ns-os__val">
                  {order.vehicle.make} {order.vehicle.model} {order.vehicle.year || ""}
                </p>
              </div>
            </div>
          )}

          {/* Items Breakdown */}
          <div className="ns-card ns-os__items">
            <h2 className="ns-grp-hd">Purchased items ({order.items.length})</h2>

            <ul className="ns-os__lines">
              {order.items.map((item, idx) => (
                <li key={idx}>
                  <span className="ns-plate ns-co__plate">
                    <Image src={item.image} alt="" fill sizes="56px" />
                  </span>
                  <span className="ns-os__lname">
                    {item.name}
                    {item.variant && <small className="ns-cat">{item.variant}</small>}
                    <small>
                      Qty {item.quantity} × Rs {formatRs(item.unitPrice)}
                    </small>
                  </span>
                  <span className="ns-os__lprice">Rs {formatRs(item.totalPrice)}</span>
                </li>
              ))}
            </ul>

            {/* Price Calculations */}
            <dl className="ns-os__totals">
              <div>
                <dt>Subtotal</dt>
                <dd>Rs {formatRs(order.pricing.subtotal)}</dd>
              </div>
              <div>
                <dt>Delivery charges</dt>
                <dd>{deliveryChargeText(order.customer.deliveryType === "pickup" ? "pickup" : "delivery")}</dd>
              </div>
              <div className="ns-os__grand">
                <dt>Total amount</dt>
                <dd>Rs {formatRs(order.pricing.grandTotal)}</dd>
              </div>
            </dl>
          </div>

          {/* Showroom info */}
          <div className="ns-os__foot">
            <p>Need changes, or fitting at the Saddar workshop?</p>
            <p className="ns-os__addr">
              <MapPin className="ns-i" aria-hidden="true" />
              <span>{BUSINESS_CONFIG.address.full}</span>
            </p>
            <Link href="/shop" className="ns-more">
              Continue shopping
              <ArrowRight className="ns-i" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="ns-page">
          <SuccessTitle title="Your order" />
        </div>
      }
    >
      <OrderSuccessContent />
    </Suspense>
  );
}
