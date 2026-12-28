import { ACTIVE_PRODUCTS_DATA, COLLECTION_PRODUCT_SLUGS } from "@/data/products";
import { collectionIdsForSlug, collectionPath, collectionSlugForId, type CollectionSlug } from "@/app/collections/collection-urls";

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
 * Links (SEO audit 8 Dec 2026, HA-01): every category opens its static
 * collection page, /collections/<slug>/ (src/app/collections/). Near-duplicate
 * collections share one page and one menu entry: Low Beam + High Beam = LED
 * Headlights, Fog Lights + Pods = Fog Lights & Light Bars, Cabin + Ambient =
 * Interior LED Lights. The old /shop/?category=<id> links 308 to the same
 * pages (src/middleware.ts).
 *
 * To add a category: add the collection and its product slugs in
 * products.ts, then one line in RAW_GROUPS below. To give it its own page,
 * also add it to src/app/collections/collection-urls.ts and its copy to
 * src/data/collections-seo.ts; until then it links to the /shop filter.
 */
export interface NavCategory {
  /** Collection id: the key in COLLECTION_PRODUCT_SLUGS (the old ?category= value on /shop). */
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
      // Also holds every High Beam kit (each H4 kit is dual beam), so one entry.
      ["low-beam", "LED Headlights", "Headlights", "/images/products/y6-h4-mini-projector-lens-1.jpg"],
      // Also holds the Pods (auxiliary lights): the same products.
      ["fog-lights", "Fog Lights & Light Bars", "Fog Lights", "/images/products/liu-hjg-projector-fog-lights-4.jpg"],
      ["parking-lights", "T10 Parking Lights", "Parking", "/images/products/premium-t10-led-bulbs-ultra-bright-1.jpg"],
      // Also holds the Ambient Lights (both are in Cabin Lights too).
      ["cabin-lights", "Interior LED Lights", "Interior", "/images/products/super-bright-led-interior-dome-lights-1.jpg"],
      ["motorcycle-leds", "Motorcycle LED Headlights", "Bike LEDs", "/images/products/rego-motorcycle-led-headlight-1.jpg"],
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
      ["car-covers", "Car Top Covers", "Top Covers", "/images/products/top-cover-poster-why-civic.jpg"],
      ["floor-mats", "5D & TPE Floor Mats", "Floor Mats", "/images/products/7d-floor-mats-premium.jpg"],
      ["dashboard-mats", "Dashboard Mats", "Dash Mats", "/images/products/dashboard-velvet-mat-01.jpg"],
      ["air-press", "Airpress & Door Visors", "Airpress", "/images/products/airpress-clip-on-01.jpg"],
      ["sunshades-curtains", "Sunshades & Curtains", "Sunshades", "/images/products/window-curtains-mesh-01.jpg"],
      ["car-perfumes", "Car Perfumes", "Perfumes", "/images/car-perfumes.jpg"],
    ],
  },
];

/**
 * Link for a collection: its static page /collections/<slug>/ (merged ids such as
 * "high-beam" give the shared page). A collection without a page yet keeps the /shop filter.
 */
export const categoryHref = (collectionId: string): string => {
  const slug = collectionSlugForId(collectionId);
  return slug ? collectionPath(slug) : `/shop?category=${encodeURIComponent(collectionId)}`;
};

/** The collection ids a category stands for: every id merged into its page, or just its own. */
const memberIds = (collectionId: string): string[] => {
  const slug = collectionSlugForId(collectionId);
  return slug ? collectionIdsForSlug(slug) : [collectionId];
};

const liveCount = (collectionId: string): number => {
  const slugs = new Set(memberIds(collectionId).flatMap((id) => COLLECTION_PRODUCT_SLUGS[id] ?? []));
  return ACTIVE_PRODUCTS_DATA.filter((p) => slugs.has(p.slug)).length;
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

/**
 * Look a category up by its collection id (undefined if empty or unknown). A merged id
 * ("high-beam", "auxpods", "ambient-lights") finds the menu entry that holds it.
 */
export const findNavCategory = (collectionId: string | null | undefined): NavCategory | undefined => {
  if (!collectionId) return undefined;
  const slug = collectionSlugForId(collectionId);
  return NAV_CATEGORIES.find(
    (category) => category.id === collectionId || (!!slug && collectionSlugForId(category.id) === slug)
  );
};

/**
 * The menu entry whose collection page is this path ("/collections/led-headlights/" or
 * without the trailing slash), for marking the current category in the header.
 */
export const findNavCategoryByPath = (pathname: string | null | undefined): NavCategory | undefined => {
  const path = pathname ? (pathname.endsWith("/") ? pathname : `${pathname}/`) : "";
  return path.startsWith("/collections/") ? NAV_CATEGORIES.find((category) => category.href === path) : undefined;
};

/**
 * Collection pages that are not menu categories (28 Dec 2026): a brand page and a price page,
 * each a second way into products that already sit in a category above. They are not in the
 * header menu, the tiles or the shop filter. The footer lists them under their group and
 * /categories/ shows them as chips, so every page of the site links to them.
 * The name here is the page's short name: src/data/collections-seo.ts reads it from this list.
 */
export interface NavExtraPage {
  slug: CollectionSlug;
  name: string;
  group: NavGroupId;
  href: string;
}

const RAW_EXTRA_PAGES: readonly (readonly [slug: CollectionSlug, name: string, group: NavGroupId])[] = [
  ["budget-led-headlights", "Budget LED Headlights", "lighting"],
  ["liu-hjg-fog-lights", "LIU HJG Fog Lights", "lighting"],
];

export const NAV_EXTRA_PAGES: NavExtraPage[] = RAW_EXTRA_PAGES.map(([slug, name, group]) => ({
  slug,
  name,
  group,
  href: collectionPath(slug),
}));

/** Short name of an extra page (throws on a slug that is not in the list, so a typo fails the build). */
export const extraPageName = (slug: CollectionSlug): string => {
  const page = NAV_EXTRA_PAGES.find((p) => p.slug === slug);
  if (!page) throw new Error(`No extra page "${slug}" in src/config/navigation.ts`);
  return page.name;
};
