import { ACTIVE_PRODUCTS_DATA, COLLECTION_PRODUCT_SLUGS } from "@/data/products";

/**
 * Site navigation (2026-12-06): ONE list of shop categories, read by the
 * header menu, the phone menu and category strip, the homepage collection
 * tiles and the footer, so they can never drift apart again.
 *
 * Every category is a collection from src/data/products.ts
 * (COLLECTION_PRODUCT_SLUGS). Its product count is computed from the live
 * catalogue, and a category with no products is left out of NAV_GROUPS /
 * NAV_CATEGORIES, so nothing ever links to an empty page. It comes back by
 * itself as soon as a product is mapped to it.
 *
 * To add a category: add the collection and its product slugs in
 * products.ts, then one line in RAW_GROUPS below.
 */
export interface NavCategory {
  /** Collection id: the ?category= value on /shop. */
  id: string;
  name: string;
  /** Short label for tight spots (phone category strip, desktop nav row). */
  shortName: string;
  /** Square tile photo. */
  image: string;
  href: string;
  /** Live products in the collection (always > 0 in the exported lists). */
  count: number;
}

export type NavGroupId = "lighting" | "interior-exterior";

export interface NavGroup {
  id: NavGroupId;
  name: string;
  /** One line under the group name in the menu. */
  blurb: string;
  categories: NavCategory[];
}

type RawCategory = readonly [id: string, name: string, shortName: string, image: string];

const RAW_GROUPS: readonly {
  id: NavGroupId;
  name: string;
  blurb: string;
  categories: readonly RawCategory[];
}[] = [
  {
    id: "lighting",
    name: "LED Lighting",
    blurb: "Headlights, fog lights, bulbs and cabin lighting",
    categories: [
      ["low-beam", "Low Beam", "Low Beam", "/images/products/y6-h4-mini-projector-lens-1.jpg"],
      ["high-beam", "High Beam", "High Beam", "/images/products/rego-racing-h4-led-headlights-1.jpg"],
      ["fog-lights", "Fog Lights", "Fog Lights", "/images/products/led-off-road-light-bar-5-lens-1.jpg"],
      ["parking-lights", "Parking Lights", "Parking", "/images/products/premium-t10-led-bulbs-ultra-bright-1.jpg"],
      ["cabin-lights", "Cabin Lights", "Cabin", "/images/products/super-bright-led-interior-dome-lights-1.jpg"],
      ["ambient-lights", "Ambient Lights", "Ambient", "/images/products/premium-auto-led-interior-light-kit-1.jpg"],
      ["auxpods", "Pods - Auxiliary Lighting", "Pods", "/images/products/4x4-led-off-road-light-bar-4-lens-1.jpg"],
      ["motorcycle-leds", "Motorcycle LEDs", "Bike LEDs", "/images/products/rego-motorcycle-led-headlight-1.jpg"],
      // No products yet: hidden until a product is mapped to them in products.ts.
      ["turn-signal", "Turn Signal", "Turn Signal", "/images/products/super-bright-t10-led-bulbs-1.jpg"],
      ["dynamic-side-mirrors", "Dynamic Side Mirrors", "Side Mirrors", "/images/products/sh-pro-two-colour-led-headlight-1.jpg"],
      ["license-plate", "License Plate", "License Plate", "/images/products/premium-t10-led-canbus-bulbs-8000k-1.jpg"],
      ["brake-lights", "Brake Lights", "Brake", "/images/products/t10-led-bulbs-super-bright-1.jpg"],
      ["fender-lights", "Fender Lights", "Fender", "/images/products/premium-t10-led-bulbs-ultra-bright-ceramic-1.jpg"],
      ["reverse-lights", "Reverse Lights", "Reverse", "/images/products/t10-led-bulbs-premium-1.jpg"],
    ],
  },
  {
    id: "interior-exterior",
    name: "Interior & Exterior",
    blurb: "Custom poshish, covers, mats and comfort accessories",
    categories: [
      ["seat-covers", "Custom Poshish", "Poshish", "/images/poshish/ai_st8-red-black-swift.jpg"],
      ["car-covers", "Car Top Covers", "Top Covers", "/images/products/top-cover-01.jpg"],
      ["floor-mats", "Floor & TP Mats", "Floor Mats", "/images/products/7d-floor-mats-premium.jpg"],
      ["dashboard-mats", "Dashboard Mats", "Dash Mats", "/images/products/dashboard-velvet-mat-01.jpg"],
      ["air-press", "Door Visors & Air Press", "Air Press", "/images/products/airpress-clip-on-01.jpg"],
      ["sunshades-curtains", "Sunshades & Curtains", "Sunshades", "/images/products/window-curtains-mesh-01.jpg"],
      ["car-perfumes", "Car Perfumes", "Perfumes", "/images/car-perfumes.jpg"],
    ],
  },
];

/** Shop URL for a collection (Next adds the trailing slash). */
export const categoryHref = (collectionId: string): string => `/shop?category=${collectionId}`;

const liveCount = (collectionId: string): number => {
  const slugs = COLLECTION_PRODUCT_SLUGS[collectionId] ?? [];
  return ACTIVE_PRODUCTS_DATA.filter((p) => slugs.includes(p.slug)).length;
};

/** Menu groups, each with only the categories that have products. */
export const NAV_GROUPS: NavGroup[] = RAW_GROUPS.map((group) => ({
  id: group.id,
  name: group.name,
  blurb: group.blurb,
  categories: group.categories
    .map(([id, name, shortName, image]) => ({
      id,
      name,
      shortName,
      image,
      href: categoryHref(id),
      count: liveCount(id),
    }))
    .filter((category) => category.count > 0),
})).filter((group) => group.categories.length > 0);

/** Every category that has products, flat, in menu order. */
export const NAV_CATEGORIES: NavCategory[] = NAV_GROUPS.flatMap((group) => group.categories);

/** Look a category up by its collection id (undefined if empty or unknown). */
export const findNavCategory = (collectionId: string | null | undefined): NavCategory | undefined =>
  collectionId ? NAV_CATEGORIES.find((category) => category.id === collectionId) : undefined;
