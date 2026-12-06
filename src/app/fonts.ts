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
 * (font-display / font-sans). The browser only downloads the weights a page
 * actually uses.
 */
export const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

export const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-barlow",
  display: "swap",
});
