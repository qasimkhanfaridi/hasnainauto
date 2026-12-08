import type { MetadataRoute } from "next";
import { BUSINESS_CONFIG } from "@/config/business";
import { ACTIVE_PRODUCTS_DATA } from "@/data/products";
import { COLLECTION_PAGES, COLLECTIONS_COPY_UPDATED } from "@/data/collections-seo";

/**
 * sitemap.xml (SEO audit 8 Dec 2026, HA-13).
 * - lastmod is the date a page's content last changed, never the build time (every URL used
 *   to carry the build time, so Google could not trust any of them). Pages with no tracked
 *   date get no lastmod.
 * - changefreq and priority are left out: Google ignores both.
 * - No <image:image> entries: Next 14.2's MetadataRoute.Sitemap has no images field (it came
 *   in Next 15). Product photos are still found through the product pages.
 */

/** Date the product pages last changed (products.ts data or the product page). Bump it when you change products. */
const PRODUCTS_UPDATED = "2026-12-08";
/** A later date for a single product when only that product changes: slug -> "YYYY-MM-DD". */
const PRODUCT_UPDATED: Readonly<Record<string, string>> = {};

/** Latest of some YYYY-MM-DD dates (they sort as text); undefined if there are none. */
const latest = (...dates: (string | undefined)[]): string | undefined =>
  dates.reduce<string | undefined>((a, b) => (b && (!a || b > a) ? b : a), undefined);

const productUpdated = (slug: string) => latest(PRODUCTS_UPDATED, PRODUCT_UPDATED[slug]) ?? PRODUCTS_UPDATED;

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = BUSINESS_CONFIG.meta.siteUrl;

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/` },
    // The catalogue page changes whenever a product does.
    { url: `${baseUrl}/shop/`, lastModified: latest(...ACTIVE_PRODUCTS_DATA.map((p) => productUpdated(p.slug))) },
    { url: `${baseUrl}/shop-by-car/` },
    { url: `${baseUrl}/categories/` },
    { url: `${baseUrl}/contact/` },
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
