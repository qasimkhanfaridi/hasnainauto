import { BUSINESS_CONFIG } from "@/config/business";
import { Product, SEAT_COVER_QUALITIES } from "@/data/products";
import { SelectedVehicle } from "@/data/vehicles";
import { deliveryFeeFor } from "@/utils/delivery";

export interface CustomBreakdown {
  quality?: string;
  color?: string;
  /** Poshish car size the price is for ("Hatchback" / "Sedan"). */
  carSize?: string;
  qualityPrice?: number;
  colorSurcharge?: number;
}

export interface CartOrderDetails {
  items: {
    product: Product;
    quantity: number;
    selectedVariant?: string;
    customDetails?: string;
    finalPrice?: number;
    /** The price the cart charges (CartContext unitPrice): poshish size + colour, chosen options. */
    unitPrice?: number;
    beam?: string;
    socket?: string;
  }[];
  customerName?: string;
  customerPhone?: string;
  city?: string;
  address?: string;
  deliveryMethod?: "pickup" | "delivery";
  selectedVehicle?: SelectedVehicle | null;
  notes?: string;
}

export interface QuickOrderDetails {
  name: string;
  phone: string;
  carMake: string;
  carModel: string;
  carYear: string;
  requirement: string;
  message?: string;
}

/**
 * Creates single-product WhatsApp order link with optional custom breakdown
 */
export function createSingleProductWhatsAppUrl(
  product: Product,
  quantity: number = 1,
  selectedVariant?: string,
  vehicle?: SelectedVehicle | null,
  customPrice?: number,
  customBreakdown?: CustomBreakdown,
  fitment?: { beam?: string; socket?: string }
): string {
  const finalPrice = customPrice !== undefined ? customPrice * quantity : (product.salePrice || product.price) * quantity;
  const vehicleStr = vehicle && vehicle.make
    ? `${vehicle.make} ${vehicle.model} ${vehicle.year || ""}`.trim()
    : "Universal / Not Specified";

  const variantStr = selectedVariant ? ` (${selectedVariant})` : "";

  let breakdownStr = "";
  if (customBreakdown?.quality) {
    breakdownStr += `\n*Quality Grade:* ${customBreakdown.quality}`;
  }
  if (customBreakdown?.color) {
    breakdownStr += `\n*Selected Color:* ${customBreakdown.color}${customBreakdown.colorSurcharge ? ` (+Rs. ${customBreakdown.colorSurcharge})` : ""}`;
  }
  if (customBreakdown?.carSize) {
    breakdownStr += `\n*Car Size:* ${customBreakdown.carSize}`;
  }
  // Poshish ordered from a card (no size chosen yet): quote both prices instead of one total.
  const poshish =
    product.isSeatCover && customPrice === undefined ? SEAT_COVER_QUALITIES.find((q) => q.productSlug === product.slug) : undefined;
  const priceLine = poshish
    ? `*Price:* ${BUSINESS_CONFIG.currency.symbol} ${poshish.hatchbackPrice.toLocaleString()} hatchback / ${BUSINESS_CONFIG.currency.symbol} ${poshish.sedanPrice.toLocaleString()} sedan (per set)`
    : `*Total Calculated Price:* ${BUSINESS_CONFIG.currency.symbol} ${finalPrice.toLocaleString()}`;

  const fitmentStr =
    (fitment?.beam ? `\n*Beam Position:* ${fitment.beam}` : "") +
    (fitment?.socket ? `\n*Socket:* ${fitment.socket}` : "");

  const text = `Assalam-o-Alaikum ${BUSINESS_CONFIG.name},

I want to order:
*Product:* ${product.name}${variantStr}${breakdownStr}
*Vehicle:* ${vehicleStr}${fitmentStr}
*Quantity:* ${quantity}
${priceLine}

Please confirm availability and booking.

Thank you.`;

  return `https://wa.me/${BUSINESS_CONFIG.whatsappRaw}?text=${encodeURIComponent(text)}`;
}

/**
 * Creates multi-item Cart WhatsApp order link
 */
export function createCartWhatsAppUrl(details: CartOrderDetails): string {
  const { items, selectedVehicle, deliveryMethod, city, notes } = details;
  // Same unit price as the cart total (CartContext cartSubtotal): the chosen price first.
  const unitOf = (item: CartOrderDetails["items"][number]) =>
    item.finalPrice ?? item.unitPrice ?? (item.product.salePrice || item.product.price);

  const itemsList = items
    .map((item, index) => {
      const price = unitOf(item) * item.quantity;
      const variant = item.selectedVariant ? ` [${item.selectedVariant}]` : "";
      const extra = item.customDetails ? ` (${item.customDetails})` : "";
      const fit = [item.beam ? `Beam: ${item.beam}` : "", item.socket ? `Socket: ${item.socket}` : ""].filter(Boolean).join(" · ");
      const fitStr = fit ? ` (${fit})` : "";
      return `${index + 1}. *${item.product.name}*${variant}${extra}${fitStr}\n   • Qty: ${item.quantity} × Rs. ${unitOf(item).toLocaleString()} = *Rs. ${price.toLocaleString()}*`;
    })
    .join("\n\n");

  const grandTotal = items.reduce(
    (sum, item) => sum + unitOf(item) * item.quantity,
    0
  );

  const vehicleStr = selectedVehicle && selectedVehicle.make
    ? `${selectedVehicle.make} ${selectedVehicle.model} ${selectedVehicle.year || ""}`.trim()
    : "";

  const deliveryStr = deliveryMethod === "pickup"
    ? "🏬 Store Pickup (Saddar, Rawalpindi)"
    : city ? `🚚 Courier Delivery to ${city}` : "🚚 Cash on Delivery (COD)";

  // Delivery charge (free from Rs 3,000, otherwise Rs 250), stated only for a delivered order.
  const deliveryFee = deliveryFeeFor(grandTotal, deliveryMethod === "pickup" ? "pickup" : "delivery");
  const sym = BUSINESS_CONFIG.currency.symbol;
  const deliveryLines =
    deliveryMethod === "pickup"
      ? ""
      : deliveryFee > 0
        ? `\n*Delivery Charge:* ${sym} ${deliveryFee.toLocaleString()}\n*Total Payable:* ${sym} ${(grandTotal + deliveryFee).toLocaleString()}`
        : "\n*Delivery Charge:* FREE";

  const text = `Assalam-o-Alaikum ${BUSINESS_CONFIG.name},

I want to place an order for the following items:

------------------------------------
${itemsList}
------------------------------------
*Total Calculated Price:* ${BUSINESS_CONFIG.currency.symbol} ${grandTotal.toLocaleString()}${deliveryLines}
*Delivery Preference:* ${deliveryStr}
${vehicleStr ? `*My Car:* ${vehicleStr}\n` : ""}${notes ? `*Notes:* ${notes}\n` : ""}
Please confirm availability and dispatch details.

Thank you!`;

  return `https://wa.me/${BUSINESS_CONFIG.whatsappRaw}?text=${encodeURIComponent(text)}`;
}

/**
 * Creates Quick WhatsApp Order / Quote link
 */
export function createQuickOrderWhatsAppUrl(details: QuickOrderDetails): string {
  const vehicleStr = `${details.carMake} ${details.carModel} ${details.carYear}`.trim();

  const text = `Assalam-o-Alaikum ${BUSINESS_CONFIG.name},

I want to inquire about:
*Requirement / Product:* ${details.requirement}
${vehicleStr ? `*Vehicle:* ${vehicleStr}\n` : ""}${details.message ? `*Notes:* ${details.message}\n` : ""}
Please share available options, pricing, and fitment. Thank you!`;

  return `https://wa.me/${BUSINESS_CONFIG.whatsappRaw}?text=${encodeURIComponent(text)}`;
}

/**
 * General customer consultation WhatsApp link
 */
export function createConsultationWhatsAppUrl(customMessage?: string): string {
  const defaultText = `Assalam-o-Alaikum ${BUSINESS_CONFIG.name}, I need consultation regarding car decoration and accessories for my vehicle.`;
  return `https://wa.me/${BUSINESS_CONFIG.whatsappRaw}?text=${encodeURIComponent(customMessage || defaultText)}`;
}

/**
 * Creates Order Confirmation WhatsApp link for completed web checkout
 */
export function createOrderConfirmationWhatsAppUrl(order: import("@/types/order").Order): string {
  const itemsText = order.items
    .map((item, idx) => `${idx + 1}. *${item.name}*${item.variant ? ` [${item.variant}]` : ""} × ${item.quantity} = ${BUSINESS_CONFIG.currency.symbol} ${item.totalPrice.toLocaleString()}`)
    .join("\n");

  const vehicleText = order.vehicle && order.vehicle.make
    ? `${order.vehicle.make} ${order.vehicle.model} ${order.vehicle.year || ""}`.trim()
    : "Unspecified";

  const paymentText = order.payment.method === "cod"
    ? "Cash on Delivery (COD)"
    : order.payment.method === "bank"
    ? `Bank Transfer (TID: ${order.payment.transactionId || "Pending"})`
    : `JazzCash (TID: ${order.payment.transactionId || "Pending"})`;

  const deliveryText = order.customer.deliveryType === "pickup"
    ? "Store Pickup at Saddar, Rawalpindi"
    : `Courier Delivery to ${order.customer.city} (${order.customer.address})`;

  const text = `Assalam-o-Alaikum ${BUSINESS_CONFIG.name},

*ONLINE ORDER CONFIRMATION*
• *Order ID:* #${order.orderId}
• *Customer:* ${order.customer.fullName} (${order.customer.phone})
• *Car:* ${vehicleText}
• *Payment Method:* ${paymentText}
• *Delivery:* ${deliveryText}

*Items Ordered:*
-------------------------------
${itemsText}
-------------------------------
• *Subtotal:* ${BUSINESS_CONFIG.currency.symbol} ${order.pricing.subtotal.toLocaleString()}
• *Delivery Charges:* ${order.pricing.deliveryFee > 0 ? `${BUSINESS_CONFIG.currency.symbol} ${order.pricing.deliveryFee.toLocaleString()}` : "FREE"}
• *Total Payable:* ${BUSINESS_CONFIG.currency.symbol} ${order.pricing.grandTotal.toLocaleString()}

Please confirm reception and dispatch schedule. Thank you!`;

  return `https://wa.me/${BUSINESS_CONFIG.whatsappRaw}?text=${encodeURIComponent(text)}`;
}

