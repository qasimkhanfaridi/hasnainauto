import { Product } from "@/data/products";

/** Novsight-style spec chips for product cards */
export function getProductSpecChips(product: Product, max = 3): string[] {
  const chips: string[] = [];
  const spec = product.specifications;

  if (spec["Power Rating"]) chips.push(String(spec["Power Rating"]).replace(" (system)", ""));
  if (spec["Luminous Flux"]) chips.push(String(spec["Luminous Flux"]).replace(" Lumens", " LM"));
  if (spec["Color Temperature"]) chips.push(String(spec["Color Temperature"]).split(" ")[0]);
  if (spec["Copper Pipes"] && chips.length < max) chips.push(String(spec["Copper Pipes"]));
  if (spec.Canbus === "Compatible" && chips.length < max) chips.push("Canbus");

  if (chips.length === 0 && product.category === "led-lights") {
    if (product.warranty?.includes("1 Year")) chips.push("1Y Warranty");
  }

  return chips.slice(0, max);
}

/**
 * The headlight sockets the shop sells kits in, in the order they are offered.
 * No kit comes in the H7 socket (owner, 25 Dec 2026), so it is not in this list.
 * Add a socket here only when a kit is really sold in it.
 */
export const HEADLIGHT_SOCKETS = ["H4", "H11", "9005", "9006"] as const;

/**
 * The headlight sockets ONE kit is sold in, read from its "Socket" specification
 * ("H4 / H11 / 9005 / 9006" gives four; "H4" gives one). Bulbs with no headlight
 * socket (T10, festoon, light bars) give an empty list.
 *
 * One reading for the product page's socket choices, the product card, the quick
 * view and the hot deals. Until 22 Dec 2026 the product page offered every
 * socket on every kit, so an H4-only kit could be ordered in 9005; the owner's
 * rule is that a kit is offered only in the sockets it really comes in. To change
 * what a kit comes in, edit its "Socket" specification in src/data/products.ts.
 */
export function productHeadlightSockets(product: Product): string[] {
  const spec = String(product.specifications?.Socket ?? "").toUpperCase();
  // Whole words only: "H4 (Dual Beam)" and "H4/H11" count, "H41" does not.
  return HEADLIGHT_SOCKETS.filter((socket) => new RegExp(`\\b${socket}\\b`).test(spec));
}

/**
 * true when a kit comes in more than one socket, so it cannot be ordered from a
 * card or a deal box (the order would carry no socket): the customer picks one
 * on the product page first.
 */
export const needsSocketChoice = (product: Product): boolean => productHeadlightSockets(product).length > 1;

export function productMatchesSocket(product: Product, socket: string): boolean {
  if (!["led-lights", "Headlight LEDs", "Fog Lights"].includes(product.category)) return false;
  const q = socket.toUpperCase();
  const haystack = [
    product.name,
    product.shortDescription,
    product.description,
    ...(product.variants?.flatMap((v) => v.options) ?? []),
    JSON.stringify(product.specifications),
  ]
    .join(" ")
    .toUpperCase();

  if (q === "H4") return haystack.includes("H4");
  if (q === "H11") return haystack.includes("H11");
  if (q === "9005") return haystack.includes("9005") || haystack.includes("HB3");
  if (q === "9006") return haystack.includes("9006") || haystack.includes("HB4");
  return haystack.includes(q);
}
