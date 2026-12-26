// next/image loader (next.config.mjs images.loaderFile), 2026-12-08.
//
// Vercel's Hobby image optimizer has a monthly quota: once it is used up, every new size
// returns "402 Payment Required" and the image is broken on the live site (it happened on go-live).
// So the site serves its own pre-resized WebP copies instead:
//   public/img-opt/{480,960,1600}/<path under /images>.webp
// made by scripts/make_img_opt.py (Pillow) from the originals in public/images,
// which are never changed. src/data/image-opt-manifest.json lists the images that have copies;
// anything else (a new photo not converted yet, remote URLs) is served as-is.
//
// After adding a photo, re-run: python scripts/make_img_opt.py ., or the new photo is served full size.
// Existing copies are kept (some were made lighter by hand); use --force only when a photo was
// replaced under the same file name, or delete that photo's three copies and run it again.
import manifest from "./data/image-opt-manifest.json";

const AVAILABLE = new Set<string>(manifest.images);

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }): string {
  if (!AVAILABLE.has(src)) return src;
  const w = width <= 480 ? 480 : width <= 960 ? 960 : 1600;
  // ?w= keeps each srcset entry distinct (and satisfies Next's "loader must use width" check);
  // the static file server ignores it.
  return `/img-opt/${w}${src.slice("/images".length).replace(/\.(jpe?g|png|webp)$/i, ".webp")}?w=${width}`;
}
