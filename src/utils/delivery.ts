import { BUSINESS_CONFIG } from "@/config/business";

/*
 * The shop's delivery charge (owner, 31 Dec 2026): Rs 250 on every courier order, whatever its
 * size. There is no free delivery any more (it was free from Rs 3,000 between 22 and 31 Dec
 * 2026). Collecting from the showroom costs nothing.
 *
 * The number lives in src/config/business.ts (delivery.standardFee). Every place that states a
 * delivery charge reads it from this file: the line under each price, the cart, the checkout,
 * the Cash on Delivery box, the WhatsApp cart message, the homepage FAQ and the shipping rate
 * in the product structured data.
 */

const { standardFee } = BUSINESS_CONFIG.delivery;
const rs = (n: number) => `Rs ${n.toLocaleString("en-PK")}`;

export type DeliveryMethod = "delivery" | "pickup";

/** Delivery charge in rupees for one order. */
export function deliveryFeeFor(method: DeliveryMethod = "delivery"): number {
  return method === "pickup" ? 0 : standardFee;
}

/** The charge as text for a totals row: "Rs 250", or "No charge" for showroom pickup. */
export const deliveryFeeLabel = (fee: number): string => (fee === 0 ? "No charge" : rs(fee));

/** The short line under a price: "COD · Delivery Rs 250". */
export const COD_LINE = `COD · Delivery ${rs(standardFee)}`;

/**
 * The one line under the cart subtotal. `method` is the cart's own pickup / delivery choice.
 * The line always names the courier charge, also when pickup is chosen: the Checkout button
 * opens the Cash on Delivery box on home delivery, so "no charge" alone would be contradicted
 * one tap later.
 */
export const cartDeliveryLine = (method: DeliveryMethod = "delivery"): string =>
  method === "pickup"
    ? `Showroom pickup no charge · COD delivery ${rs(standardFee)}`
    : `COD delivery ${rs(standardFee)}`;

/** The whole rule as one sentence, for FAQ answers. */
export const DELIVERY_RULE = `Delivery is ${rs(standardFee)} per order.`;
