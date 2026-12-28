/**
 * URLs of the static collection pages, /collections/<slug>/ (SEO audit 8 Dec 2026, HA-01).
 *
 * Kept in this small file with no imports, because three places need it:
 * - src/middleware.ts (edge): 308 from the old /shop/?category=<id> filter URLs,
 * - src/config/navigation.ts (header, footer, tiles): where each category links,
 * - src/data/collections-seo.ts (the pages' copy) and the sitemap.
 * Importing the product data here would put the whole catalogue into the middleware.
 *
 * A collection id is a key of COLLECTION_PRODUCT_SLUGS in src/data/products.ts (the old
 * ?category= value). Near-duplicate collections share one page: high beam is a subset of
 * low beam, auxpods equal fog lights, ambient lights are a subset of cabin lights.
 * Collections with no products yet (turn signal, brake lights...) have no page and no line
 * here. To give one a page: add its slug below, map its id, and add its copy in
 * src/data/collections-seo.ts.
 *
 * Two pages are not menu categories (28 Dec 2026): "liu-hjg-fog-lights" is a brand page (its
 * id "liu-hjg" exists only for this page), and "budget-led-headlights" has no id at all: its
 * products are worked out from the prices (DERIVED_PRODUCTS in src/data/collections-seo.ts).
 */
export const COLLECTION_SLUGS = [
  "car-poshish-seat-covers",
  "car-covers",
  "floor-mats",
  "dashboard-mats",
  "air-press",
  "sunshades-curtains",
  "car-perfumes",
  "led-headlights",
  "budget-led-headlights",
  "fog-lights-light-bars",
  "liu-hjg-fog-lights",
  "t10-parking-lights",
  "interior-led-lights",
  "motorcycle-led-headlights",
] as const;

export type CollectionSlug = (typeof COLLECTION_SLUGS)[number];

/** Old collection id (the ?category= value) -> collection page slug. The first id of a page is its main one. */
const SLUG_BY_COLLECTION_ID: Readonly<Record<string, CollectionSlug>> = {
  "seat-covers": "car-poshish-seat-covers",
  "car-covers": "car-covers",
  "floor-mats": "floor-mats",
  "dashboard-mats": "dashboard-mats",
  "air-press": "air-press",
  "sunshades-curtains": "sunshades-curtains",
  "car-perfumes": "car-perfumes",
  "low-beam": "led-headlights",
  "high-beam": "led-headlights",
  "fog-lights": "fog-lights-light-bars",
  auxpods: "fog-lights-light-bars",
  "liu-hjg": "liu-hjg-fog-lights",
  "parking-lights": "t10-parking-lights",
  "cabin-lights": "interior-led-lights",
  "ambient-lights": "interior-led-lights",
  "motorcycle-leds": "motorcycle-led-headlights",
};

/** Page slug for an old collection id, or undefined (own keys only, so "constructor" etc. never match). */
export const collectionSlugForId = (collectionId: string | null | undefined): CollectionSlug | undefined =>
  collectionId && Object.prototype.hasOwnProperty.call(SLUG_BY_COLLECTION_ID, collectionId)
    ? SLUG_BY_COLLECTION_ID[collectionId]
    : undefined;

/** Every old collection id that a page merges, main id first. */
export const collectionIdsForSlug = (slug: CollectionSlug): string[] =>
  Object.keys(SLUG_BY_COLLECTION_ID).filter((id) => SLUG_BY_COLLECTION_ID[id] === slug);

/** Site path of a collection page, with the trailing slash the site uses. */
export const collectionPath = (slug: CollectionSlug): string => `/collections/${slug}/`;

export const isCollectionSlug = (value: string): value is CollectionSlug =>
  (COLLECTION_SLUGS as readonly string[]).includes(value);
