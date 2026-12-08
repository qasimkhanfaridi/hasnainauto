import { Barlow, Barlow_Condensed } from "next/font/google";

/**
 * The site's two typefaces (Night Showroom design system, 2026-12-06),
 * self-hosted by next/font so there is no request to Google at runtime.
 *
 * - Barlow Condensed: display face. ALWAYS uppercase. Italic 800 for
 *   headlines, italic 700 for buttons, upright 600/700 for labels and prices.
 * - Barlow: everything a person reads as a sentence, and product names.
 *
 * They are exposed as CSS variables on <html> (see layout.tsx) and read by
 * src/app/showroom.css (--ns-fd / --ns-fb) and tailwind.config.ts
 * (font-display / font-sans).
 *
 * Preloading (SEO audit 8 Dec 2026, HA-12): a preloaded file is ALWAYS
 * downloaded, used or not, so only the display face is preloaded: the header,
 * nav, hero headline and buttons above the fold are all Barlow Condensed.
 * next/font preloads per family, not per weight, so its six files (600/700/800,
 * normal and italic) stay preloaded. Barlow is not preloaded: the browser
 * fetches only the weights a page really uses, and until then shows the
 * size-matched fallback next/font generates (adjustFontFallback), so text does
 * not jump.
 */
export const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-barlow-condensed",
  display: "swap",
  preload: true,
});

export const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-barlow",
  display: "swap",
  preload: false,
});
