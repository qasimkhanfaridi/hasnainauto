"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, Plus, Minus, ShoppingCart, ArrowRight, Car, Store, Truck } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useVehicle } from "@/context/VehicleContext";
import { createCartWhatsAppUrl } from "@/utils/whatsapp";
import { QuickCodModal } from "@/components/QuickCodModal";
import { WhatsAppIcon } from "@/components/ui/icons";
import { formatRs, inertOutside, lockScroll, trapTab } from "@/utils/dialog";
import { cartDeliveryLine } from "@/utils/delivery";

/**
 * CART DRAWER (Night Showroom, 2026-12-07; spec section 6 "Cart drawer").
 * Right-side dark shell, the line list on a well surface, dark footer with the
 * subtotal. Behaviour is unchanged from the 2026-11-18 drawer: same cart
 * operations, same WhatsApp message (with the pickup / delivery choice), and
 * the Checkout button opens the same Quick COD modal that posts the order.
 * The Hot Deal 24-hour countdown banner was removed (spec section 9: no
 * countdowns); CartItem.addedAt is still stored by CartContext.
 */
export const CartDrawer: React.FC = () => {
  const { items, updateQuantity, removeFromCart, cartSubtotal, isCartOpen, closeCart, clearCart } = useCart();
  // Set when a COD order from the cart succeeds; the cart is emptied when the success screen
  // closes (not at once: the success screen still reads cartSubtotal for its total).
  const orderPlacedRef = useRef(false);
  const { selectedVehicle } = useVehicle();
  const [codOpen, setCodOpen] = useState(false);

  const [deliveryMethod, setDeliveryMethod] = useState<"pickup" | "delivery">("pickup");

  const rootRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  // Slide in/out (2026-11-18): the drawer stays mounted while it slides, so it
  // animates BOTH ways. `visible` keeps it in the DOM for the 300ms close
  // slide, then unmounts it; `slidIn` flips 30ms after mount so the browser
  // paints the off-screen state first and the transform actually transitions.
  const [visible, setVisible] = useState(false);
  const [slidIn, setSlidIn] = useState(false);
  useEffect(() => {
    if (isCartOpen) {
      setVisible(true);
      const t = setTimeout(() => setSlidIn(true), 30);
      return () => clearTimeout(t);
    }
    setSlidIn(false);
    const t = setTimeout(() => setVisible(false), 300);
    return () => clearTimeout(t);
  }, [isCartOpen]);

  // Dialog behaviour while open: page scroll locked, the rest of the page
  // inert, focus to the close button, and back to the opener on close.
  useEffect(() => {
    if (!isCartOpen || !visible) return;
    const opener = document.activeElement as HTMLElement | null;
    const releaseScroll = lockScroll();
    const releaseInert = inertOutside(rootRef.current);
    closeBtnRef.current?.focus();
    return () => {
      releaseScroll();
      releaseInert();
      if (opener && opener !== document.body && document.contains(opener)) opener.focus();
    };
  }, [isCartOpen, visible]);

  // Escape closes the cart (the COD modal, when it is on top, handles its own Escape).
  useEffect(() => {
    if (!isCartOpen || codOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCartOpen, closeCart, codOpen]);

  if (!visible) return null;

  const handleWhatsAppCheckout = () => {
    if (items.length === 0) return;

    const url = createCartWhatsAppUrl({
      items,
      deliveryMethod,
      selectedVehicle,
    });

    window.open(url, "_blank");
  };

  const lineCount = items.length;

  return (
    <div ref={rootRef} className={isCartOpen ? undefined : "pointer-events-none"}>
      <div
        className={`ns-cartscrim ns-backdrop${slidIn ? " is-open" : ""}`}
        aria-hidden="true"
        onClick={closeCart}
      />

      <aside
        ref={sheetRef}
        className={`ns-cartsheet ns-sheet${slidIn ? " is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ns-cart-title"
        onKeyDown={(e) => trapTab(e, sheetRef.current)}
      >
        <div className="ns-sheet__hd">
          <h2 id="ns-cart-title">Your cart</h2>
          <span className="ns-sheet__count">
            {lineCount}
            <span className="sr-only"> {lineCount === 1 ? "item" : "items"}</span>
          </span>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={closeCart}
            className="ns-icon-btn ns-sheet__x"
            aria-label="Close cart"
          >
            <X className="ns-i" aria-hidden="true" />
          </button>
        </div>

        <div className="ns-sheet__body ns-cartsheet__body">
          {items.length === 0 ? (
            <div className="ns-empty">
              <span className="ns-halo" aria-hidden="true">
                <ShoppingCart className="ns-i" />
              </span>
              <b>Your cart is empty</b>
              <p>Browse the shop and add the parts you need.</p>
              <Link href="/shop?category=low-beam" className="ns-btn ns-btn--primary" onClick={closeCart}>
                Shop LED Lights
              </Link>
            </div>
          ) : (
            <>
              <ul className="ns-clines">
                {items.map((item, idx) => {
                  const itemUnitPrice = item.unitPrice ?? (item.product.salePrice || item.product.price);
                  const price = itemUnitPrice * item.quantity;
                  const option = [item.selectedVariant, item.beam, item.socket].filter(Boolean).join(" · ");
                  return (
                    <li
                      key={`${item.product.id}-${item.selectedVariant || ""}-${idx}`}
                      className="ns-cline ns-card"
                    >
                      <span className="ns-plate ns-cline__plate">
                        <Image src={item.product.images[0]} alt="" fill sizes="72px" />
                      </span>

                      <div className="ns-cline__body">
                        <p className="ns-cline__name">{item.product.name}</p>
                        {option && <p className="ns-cat">{option}</p>}
                        <p className="ns-price ns-cline__price">
                          <span className="ns-price__rs">Rs</span>
                          <span className="ns-price__now">{formatRs(price)}</span>
                        </p>

                        <div className="ns-cline__row">
                          <div className="ns-stepper ns-stepper--sm ns-stepper--tap" role="group" aria-label="Quantity">
                            <button
                              type="button"
                              aria-label={`One less: ${item.product.name}`}
                              onClick={() =>
                                updateQuantity(
                                  item.product.id,
                                  item.quantity - 1,
                                  item.selectedVariant,
                                  item.beam,
                                  item.socket
                                )
                              }
                            >
                              <Minus className="ns-i" aria-hidden="true" />
                            </button>
                            <output aria-live="polite">{item.quantity}</output>
                            <button
                              type="button"
                              aria-label={`One more: ${item.product.name}`}
                              onClick={() =>
                                updateQuantity(
                                  item.product.id,
                                  item.quantity + 1,
                                  item.selectedVariant,
                                  item.beam,
                                  item.socket
                                )
                              }
                            >
                              <Plus className="ns-i" aria-hidden="true" />
                            </button>
                          </div>

                          <button
                            type="button"
                            className="ns-textlink"
                            onClick={() =>
                              removeFromCart(item.product.id, item.selectedVariant, item.beam, item.socket)
                            }
                            aria-label={`Remove ${item.product.name}`}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Pickup / delivery choice: it goes into the WhatsApp order message */}
              <fieldset className="ns-cartsheet__pref">
                <legend className="ns-label">How do you want it?</legend>
                <label className={`ns-radio${deliveryMethod === "pickup" ? " is-on" : ""}`}>
                  <input
                    type="radio"
                    name="ns-cart-fulfil"
                    checked={deliveryMethod === "pickup"}
                    onChange={() => setDeliveryMethod("pickup")}
                  />
                  <Store className="ns-i" aria-hidden="true" />
                  <span>Saddar Showroom (Free Fitting)</span>
                </label>
                <label className={`ns-radio${deliveryMethod === "delivery" ? " is-on" : ""}`}>
                  <input
                    type="radio"
                    name="ns-cart-fulfil"
                    checked={deliveryMethod === "delivery"}
                    onChange={() => setDeliveryMethod("delivery")}
                  />
                  <Truck className="ns-i" aria-hidden="true" />
                  <span>Nationwide COD Delivery</span>
                </label>
              </fieldset>

              {selectedVehicle && (
                <p className="ns-cartsheet__car">
                  <Car className="ns-i" aria-hidden="true" />
                  <span>
                    {selectedVehicle.make} {selectedVehicle.model} {selectedVehicle.year || ""}
                  </span>
                  <span className="ns-tag">Attached</span>
                </p>
              )}
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="ns-sheet__ft">
            <div className="ns-sheet__sum">
              <span>Subtotal</span>
              <span className="ns-total">Rs {formatRs(cartSubtotal)}</span>
            </div>
            {/* Courier charge for this cart; showroom pickup is free (the Cash on Delivery box shows the total). */}
            <p className="ns-cod">{cartDeliveryLine(cartSubtotal, deliveryMethod)}</p>

            <div className="ns-sheet__acts">
              {/* Checkout opens the same Quick COD modal as before (it posts the order) */}
              <button
                type="button"
                onClick={() => setCodOpen(true)}
                className="ns-btn ns-btn--primary ns-btn--tail ns-btn--block ns-btn--lg"
              >
                Checkout
                <ArrowRight className="ns-i" aria-hidden="true" />
              </button>
              <button type="button" onClick={handleWhatsAppCheckout} className="ns-btn ns-btn--wa ns-btn--block">
                <WhatsAppIcon className="ns-i ns-i--f" />
                Order on WhatsApp
              </button>
              <button type="button" onClick={closeCart} className="ns-more ns-sheet__cont">
                Continue shopping
              </button>
            </div>
          </div>
        )}
      </aside>

      {/* Quick COD Modal for Cart items */}
      <QuickCodModal
        isOpen={codOpen}
        onClose={() => {
          setCodOpen(false);
          if (orderPlacedRef.current) {
            orderPlacedRef.current = false;
            clearCart();
            closeCart();
          }
        }}
        items={items.map(it => ({
          id: it.product.id,
          name: it.product.name,
          image: it.product.images[0],
          quantity: it.quantity,
          price: it.unitPrice || (it.product.salePrice || it.product.price),
          variant: it.selectedVariant,
          beam: it.beam,
          socket: it.socket,
        }))}
        totalPrice={cartSubtotal}
        onOrderSuccess={() => {
          orderPlacedRef.current = true;
        }}
      />
    </div>
  );
};
