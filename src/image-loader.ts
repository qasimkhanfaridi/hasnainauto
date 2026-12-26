// next/image loader (next.config.mjs images.loaderFile), 2026-12-08.
//
// Vercel's Hobby image optimizer has a monthly quota: once it is used up, every new size
// returns "402 Payment Required" and the image is broken on the live site (it happened on go-live).
// So the site serves its own pre-resized WebP copies instead:
//   public/img-opt/{480,960,1600}/<path under /images>.webp
// A photo whose 1600 copy is heavy also has a lighter copy in public/img-opt/1200 (at most 1200 wide
// and 1600 tall). Screens that ask for up to 1200 px (phones with sharp screens) get that one;
// before, they got the 1600 copy. The manifest lists these photos under "images1200".
// made by scripts/make_img_opt.py (Pillow) from the originals in public/images,
// which are never changed. src/data/image-opt-manifest.json lists the images that have copies;
// anything else (a new photo not converted yet, remote URLs) is served as-is.
//
// After adding a photo, re-run: python scripts/make_img_opt.py ., or the new photo is served full size.
// Existing copies are kept (some were made lighter by hand); use --force only when a photo was
// replaced under the same file name, or delete that photo's copies under img-opt/480, 960 and 1600
// and run it again (its phone copy under img-opt/1200 is then made again too).
import manifest from "./data/image-opt-manifest.json";

const AVAILABLE = new Set<string>(manifest.images);
// The list may be missing in a manifest written by an older copy of the script: then no phone copies.
const PHONE_COPY = new Set<string>((manifest as { images1200?: string[] }).images1200 ?? []);

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }): string {
  if (!AVAILABLE.has(src)) return src;
  const w = width <= 480 ? 480 : width <= 960 ? 960 : width <= 1200 && PHONE_COPY.has(src) ? 1200 : 1600;
  // ?w= keeps each srcset entry distinct (and satisfies Next's "loader must use width" check);
  // the static file server ignores it.
  return `/img-opt/${w}${src.slice("/images".length).replace(/\.(jpe?g|png|webp)$/i, ".webp")}?w=${width}`;
}
