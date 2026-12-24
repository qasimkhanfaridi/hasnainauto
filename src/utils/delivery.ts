import { BUSINESS_CONFIG } from "@/config/business";

/*
 * The shop's delivery charge (owner, 22 Dec 2026): courier delivery is free on an order of
 * Rs 3,000 or more and Rs 250 on a smaller one. Collecting from the showroom costs nothing.
 *
 * The two numbers live in src/config/business.ts (delivery.freeDeliveryThreshold and
 * delivery.standardFee). Every place that states a delivery charge reads it from this file:
 * the line under each price, the cart, the checkout, the Cash on Delivery box, the WhatsApp
 * cart message, the homepage FAQ and the shipping rate in the product structured data.
 * Before this the site printed "COD Free Delivery" under every price and the checkout
 * showed no delivery charge at all.
 */

const { standardFee, freeDeliveryThreshold } = BUSINESS_CONFIG.delivery;
const rs = (n: number) => `Rs ${n.toLocaleString("en-PK")}`;

export type DeliveryMethod = "delivery" | "pickup";

/** Delivery charge in rupees for an order whose items add up to `orderValue`. */
export function deliveryFeeFor(orderValue: number, method: DeliveryMethod = "delivery"): number {
  if (method === "pickup") return 0;
  return orderValue >= freeDeliveryThreshold ? 0 : standardFee;
}

/** The charge as text for a totals row: "Free" or "Rs 250". */
export const deliveryFeeLabel = (fee: number): string => (fee === 0 ? "Free" : rs(fee));

/** The short line under a price: "COD · Free Delivery" or "COD · Delivery Rs 250". */
export const codLine = (price: number): string =>
  deliveryFeeFor(price) === 0 ? "COD · Free Delivery" : `COD · Delivery ${rs(standardFee)}`;

/** The note that goes beside a Rs 250 charge: "Free delivery on orders of Rs 3,000 or more". */
export const FREE_DELIVERY_NOTE = `Free delivery on orders of ${rs(freeDeliveryThreshold)} or more`;

/**
 * The one line under the cart subtotal. `method` is the cart's own pickup / delivery choice.
 * The line always names the courier charge, also when pickup is chosen: the Checkout button
 * opens the Cash on Delivery box on home delivery, so "no charge" alone would be contradicted
 * one tap later.
 */
export const cartDeliveryLine = (orderValue: number, method: DeliveryMethod = "delivery"): string => {
  if (deliveryFeeFor(orderValue) === 0) return "Free COD delivery on this order";
  return method === "pickup"
    ? `Showroom pickup free · COD delivery ${rs(standardFee)}`
    : `COD delivery ${rs(standardFee)} · free from ${rs(freeDeliveryThreshold)}`;
};

/** The whole rule as one sentence, for FAQ answers. */
export const DELIVERY_RULE = `Delivery is free on orders of ${rs(freeDeliveryThreshold)} or more and ${rs(standardFee)} on smaller orders.`;
