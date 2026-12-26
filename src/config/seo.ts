import type { Metadata } from "next";
import ogManifest from "@/data/og-image-manifest.json";

/** The picture WhatsApp, Facebook and other apps show for a link to the site, on every page
 *  that does not set its own (home, shop, contact...). It is a 1200x630 crop of the hero
 *  photo: the old one was a rough bulb cut-out, 2560x2560 although declared 1200x630.
 *  The centre square (WhatsApp's small thumbnail) still shows both headlights and the plate.
 *  The file sits in public/ outside /images so the photo resize script leaves it alone.
 *  When replacing it: keep 1200x630 and well under 300 KB. Apps cache previews, so an
 *  already-shared link keeps its old picture for a while. */
export const DEFAULT_OG_IMAGE = {
  url: "/og-image.jpg",
  width: 1200,
  height: 630,
  alt: "Red Honda Civic with LED headlights on in the Hasnain Auto showroom, Saddar Rawalpindi",
};

type PageImage = { url: string; alt: string; width?: number; height?: number };

/**
 * The link-preview picture of a product or collection page: public/og/<slug>.jpg, 1200x630 and
 * under about 200 KB, made by scripts/make_og_images.py from the page's first photo (the whole
 * photo on a dark background, so a tall photo is not cut). Before, these pages gave the
 * full-size photo itself, up to 1.2 MB. The copy is used only while it was made from `photo`
 * (src/data/og-image-manifest.json); a new product, or a changed first photo, gives the photo
 * itself until the script is run again.
 */
const OG_COPIES: Record<string, string> = ogManifest.images;
export function ogImage(slug: string, photo: string, alt: string): PageImage {
  return OG_COPIES[slug] === photo
    ? { url: `/og/${slug}.jpg`, width: ogManifest.width, height: ogManifest.height, alt }
    : { url: photo, alt };
}

/** Appended to every page title by the root layout template ("%s | Hasnain Auto").
 *  Keep "<page title> | Hasnain Auto" at 60 characters or less, so the page part
 *  gets at most 45 (SEO audit 8 Dec 2026, HA-10). */
export const TITLE_SUFFIX = " | Hasnain Auto";

type PageMetaInput = {
  /** Page title without the brand suffix (the root layout template adds it). */
  title: string;
  description: string;
  /** Path with leading and trailing slash, e.g. "/shop/". */
  path: string;
  /** Full <title> override, used where the brand is already in the title. */
  absoluteTitle?: string;
  image?: PageImage;
};

/**
 * One place that builds per-page metadata so the canonical URL, Open Graph
 * and Twitter tags always describe the same page (a child `openGraph`
 * object replaces the root one in Next.js, so every field is set here).
 */
export function pageMeta({ title, description, path, absoluteTitle, image }: PageMetaInput): Metadata {
  const fullTitle = absoluteTitle ?? `${title}${TITLE_SUFFIX}`;
  const images = [image ?? DEFAULT_OG_IMAGE];
  return {
    title: absoluteTitle ? { absolute: absoluteTitle } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_PK",
      siteName: "Hasnain Auto Decoration",
      url: path,
      title: fullTitle,
      description,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images,
    },
  };
}
