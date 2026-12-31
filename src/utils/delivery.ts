/*
 * Delivery wording (owner, 31 Dec 2026): the shop decides the delivery charge for each order and
 * tells the customer on the confirmation call. The site never states a rate and never says
 * delivery is free. Collecting from the showroom has no charge.
 *
 * Every place that speaks about the delivery charge reads its words from this file: the line
 * under each price, the cart, the checkout, the Cash on Delivery box, the WhatsApp messages and
 * the homepage FAQ. public/llms.txt repeats it by hand.
 */

export type DeliveryMethod = "delivery" | "pickup";

/** The delivery row of a totals block. */
export const deliveryChargeText = (method: DeliveryMethod = "delivery"): string =>
  method === "pickup" ? "No charge" : "Confirmed on call";

/** The label of the last row: the amount shown never includes a courier charge. */
export const totalLabel = (method: DeliveryMethod = "delivery"): string =>
  method === "pickup" ? "Total payable" : "Total without delivery";

/** The short line under a price. */
export const COD_LINE = "Cash on Delivery";

/**
 * The one line under the cart subtotal, the same for pickup and delivery: the Checkout button
 * opens the Cash on Delivery box on home delivery.
 */
export const CART_DELIVERY_LINE = "Delivery charges confirmed on call";

/** The whole rule as one sentence, for FAQ answers. */
export const DELIVERY_RULE = "Delivery charges are decided per order and told to you on that call.";
