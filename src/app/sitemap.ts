import type { MetadataRoute } from "next";
import { BUSINESS_CONFIG } from "@/config/business";
import { ACTIVE_PRODUCTS_DATA } from "@/data/products";
import { COLLECTION_PAGES, COLLECTIONS_COPY_UPDATED } from "@/data/collections-seo";

/**
 * sitemap.xml (SEO audit 8 Dec 2026, HA-13).
 * - lastmod is the date a page's content last changed, never the build time (every URL used
 *   to carry the build time, so Google could not trust any of them).
 * - The dates are typed by hand (three constants: SITE_UPDATED and PRODUCTS_UPDATED below,
 *   COLLECTIONS_COPY_UPDATED in src/data/collections-seo.ts). Raise them with each content
 *   release, to the day it goes live. Until 25 Dec 2026 they still said 8 Dec, although
 *   products changed on 16, 20 and 25 Dec.
 * - changefreq and priority are left out: Google ignores both.
 * - No <image:image> entries: Next 14.2's MetadataRoute.Sitemap has no images field (it came
 *   in Next 15). Product photos are still found through the product pages.
 */

/**
 * Date of the last release that changed something every page shows (top bar, footer, the shop
 * details in the structured data). 25 Dec 2026: opening hours, delivery charge, map and
 * coordinates. 26 Dec 2026: the "Follow us" row in the footer and the shop's accounts in the
 * structured data. The four fixed pages with no date of their own use it.
 */
const SITE_UPDATED = "2026-12-26";
/** Date the product pages last changed (products.ts data or the product page). Bump it when you change products. */
const PRODUCTS_UPDATED = "2026-12-26";
/** A later date for a single product when only that product changes: slug -> "YYYY-MM-DD". */
const PRODUCT_UPDATED: Readonly<Record<string, string>> = {
  "liu-hjg-projector-fog-lights-4-lens": "2026-12-29",
  "liu-hjg-h-p115-3-lens-fog-light": "2026-12-29",
  "liu-hjg-s124-3-lens-fog-light": "2026-12-29",
  "liu-hjg-j-c20-bike-light": "2026-12-29",
  "m8-pro-led-headlight": "2026-12-28",
  "blaze-18000w-led-headlight": "2026-12-28",
  "blaze-2000-led-headlight": "2026-12-28",
  // 28 Dec 2026: these pages got a link to the new budget LED headlights page.
  "ktm-ai-led-headlight": "2026-12-28",
  "h11-mini-projector-lens-led": "2026-12-28",
  "sh-pro-two-colour-led-headlight": "2026-12-28",
  "y6-h4-mini-projector-lens": "2026-12-28",
  "rego-racing-h4-led-headlights": "2026-12-28",
  // 29 Dec 2026: new text and links between the pages Google had not added yet.
  "led-headlight-auto-intelligent-system-v150": "2026-12-29",
  "copper-led-headlights-h4-wooden-box": "2026-12-29",
  "4x4-led-off-road-light-bar-4-lens": "2026-12-29",
  "led-off-road-light-bar-5-lens": "2026-12-29",
  "rego-motorcycle-led-headlight": "2026-12-29",
  "aura-retractable-roller-curtains": "2026-12-29",
  "premium-auto-led-interior-light-kit": "2026-12-29",
  "led-festoon-bulbs-31mm-21-led": "2026-12-29",
  "super-bright-t10-led-bulbs": "2026-12-29",
  "t10-led-bulbs-premium": "2026-12-29",
  "t10-led-bulbs-super-bright": "2026-12-29",
  "premium-t10-led-bulbs-ultra-bright": "2026-12-29",
  "premium-t10-led-bulbs-ultra-bright-ceramic": "2026-12-29",
  "premium-t10-led-canbus-bulbs-8000k": "2026-12-29",
};

/** Latest of some YYYY-MM-DD dates (they sort as text); undefined if there are none. */
const latest = (...dates: (string | undefined)[]): string | undefined =>
  dates.reduce<string | undefined>((a, b) => (b && (!a || b > a) ? b : a), undefined);

const productUpdated = (slug: string) => latest(PRODUCTS_UPDATED, PRODUCT_UPDATED[slug]) ?? PRODUCTS_UPDATED;

/** The home page (brands strip, category tiles), /shop/ and /categories/ (list of all products) change whenever a product does. */
const CATALOGUE_UPDATED = latest(SITE_UPDATED, ...ACTIVE_PRODUCTS_DATA.map((p) => productUpdated(p.slug)));

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = BUSINESS_CONFIG.meta.siteUrl;

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: CATALOGUE_UPDATED },
    { url: `${baseUrl}/shop/`, lastModified: CATALOGUE_UPDATED },
    { url: `${baseUrl}/shop-by-car/`, lastModified: "2026-12-29" },
    { url: `${baseUrl}/categories/`, lastModified: CATALOGUE_UPDATED },
    { url: `${baseUrl}/contact/`, lastModified: SITE_UPDATED },
  ];

  // Static collection pages (/collections/<slug>/), only those with live products.
  const collectionRoutes: MetadataRoute.Sitemap = COLLECTION_PAGES.map((page) => ({
    url: `${baseUrl}${page.path}`,
    lastModified: latest(COLLECTIONS_COPY_UPDATED, ...page.products.map((p) => productUpdated(p.slug))),
  }));

  const productRoutes: MetadataRoute.Sitemap = ACTIVE_PRODUCTS_DATA.map((p) => ({
    url: `${baseUrl}/product/${p.slug}/`,
    lastModified: productUpdated(p.slug),
  }));

  return [...staticRoutes, ...collectionRoutes, ...productRoutes];
}
