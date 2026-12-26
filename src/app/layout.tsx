import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./showroom.css";
import { barlow, barlowCondensed } from "./fonts";
import { Providers } from "@/components/Providers";
import { BUSINESS_CONFIG } from "@/config/business";
import { DEFAULT_OG_IMAGE } from "@/config/seo";
import { OPENING_SEEN_CHECK_SCRIPT } from "@/utils/opening";
import { ACTIVE_PRODUCTS_DATA, SEAT_COVER_QUALITIES } from "@/data/products";

// LocalBusiness priceRange from the live catalogue (cheapest item to the dearest
// poshish set), so it never drifts from products.ts again (SEO audit 8 Dec 2026, HA-16).
const CATALOGUE_PRICES = [
  ...ACTIVE_PRODUCTS_DATA.filter((p) => !p.isSeatCover).map((p) => p.salePrice || p.price),
  ...SEAT_COVER_QUALITIES.flatMap((q) => [q.hatchbackPrice, q.sedanPrice]),
];
const rs = (n: number) => `Rs. ${n.toLocaleString("en-PK")}`;
const PRICE_RANGE = `${rs(Math.min(...CATALOGUE_PRICES))} - ${rs(Math.max(...CATALOGUE_PRICES))}`;

const SITE_TITLE = "Car Poshish, Seat Covers & Car Accessories | Hasnain Auto";
const SITE_DESCRIPTION =
  "Custom car poshish (seat covers) with 5-year stitching warranty, car top covers, LED headlights & floor mats. Fitting in Saddar, Rawalpindi. COD Pakistan.";

export const viewport: Viewport = {
  themeColor: "#0B0D11",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: {
    default: SITE_TITLE,
    template: "%s | Hasnain Auto",
  },
  description: SITE_DESCRIPTION,
  keywords: BUSINESS_CONFIG.meta.keywords,
  applicationName: "Hasnain Auto Decoration",
  appleWebApp: {
    capable: true,
    title: "Hasnain Auto Decoration",
  },
  authors: [{ name: "Hasnain Auto Decoration" }],
  creator: "Hasnain Auto Decoration",
  metadataBase: new URL(BUSINESS_CONFIG.meta.siteUrl),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48 32x32 16x16", type: "image/x-icon" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: ["/favicon.ico"],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "en_PK",
    url: `${BUSINESS_CONFIG.meta.siteUrl}/`,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    siteName: "Hasnain Auto Decoration",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "google1b6b9152a588424e",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Comprehensive Disambiguated Entity Schema for Google Knowledge Graph, Wikidata & AI Search Engines
  const entityJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["AutoPartsStore", "AutomotiveBusiness", "LocalBusiness", "Organization"],
        "@id": `${BUSINESS_CONFIG.meta.siteUrl}/#entity`,
        "name": "Hasnain Auto Decoration & Accessories",
        "legalName": "Hasnain Auto Decoration",
        "alternateName": [
          "Hasnain Auto Decoration",
          "Hasnain Auto",
          "Hasnain Auto Rawalpindi",
          "Hasnain Auto Saddar",
          "Hasnain Car Poshish Center",
          "Hasnain Auto Decoration Accessories",
        ],
        "disambiguatingDescription":
          "Hasnain Auto Decoration & Accessories is a well-known automotive aftermarket retail store, car lighting specialist, and custom upholstery poshish workshop established in Azhar Shaheed Auto Market, Kashmir Road, Saddar, Rawalpindi, Pakistan.",
        "description":
          "Pakistan's trusted custom car poshish & auto accessories shop. Hand-stitched leather seat covers with 5-year warranty, custom-fit car top covers, copper LED headlights, 5D/TPE floor mats, dashboard mats & airpress. Walk-in workshop Rawalpindi or COD delivery across Pakistan.",
        "url": BUSINESS_CONFIG.meta.siteUrl,
        "logo": {
          "@type": "ImageObject",
          "url": `${BUSINESS_CONFIG.meta.siteUrl}/icon-512x512.png`,
          "width": 512,
          "height": 512,
        },
        // Must be files that exist in public/images: the first entry used to name
        // top-cover-marketing-01.jpg, which was never in the repo, so search engines got a 404.
        "image": [
          `${BUSINESS_CONFIG.meta.siteUrl}/images/hero-civic-x-red.jpg`,
          `${BUSINESS_CONFIG.meta.siteUrl}/images/hasnain-auto-logo-lockup.jpg`,
        ],
        "telephone": BUSINESS_CONFIG.phone,
        "priceRange": PRICE_RANGE,
        "currenciesAccepted": "PKR",
        "paymentAccepted": [
          "Cash",
          "Cash on Delivery",
          "Bank Transfer",
          "JazzCash",
          "Raast",
          "Debit Card",
          "Credit Card",
        ],
        "areaServed": [
          { "@type": "Country", "name": "Pakistan" },
          { "@type": "City", "name": "Rawalpindi" },
          { "@type": "City", "name": "Islamabad" },
          { "@type": "City", "name": "Lahore" },
          { "@type": "City", "name": "Karachi" },
          { "@type": "City", "name": "Faisalabad" },
          { "@type": "City", "name": "Multan" },
          { "@type": "City", "name": "Peshawar" },
          { "@type": "City", "name": "Sialkot" },
          { "@type": "City", "name": "Gujranwala" },
          { "@type": "City", "name": "Quetta" },
          { "@type": "AdministrativeArea", "name": "Punjab" },
          { "@type": "AdministrativeArea", "name": "Sindh" },
          { "@type": "AdministrativeArea", "name": "KPK" },
          { "@type": "AdministrativeArea", "name": "Balochistan" },
        ],
        "knowsAbout": [
          "Custom Car Poshish Pakistan",
          "Car Seat Covers Pakistan",
          "Leather Seat Covers Custom Fitting",
          "Car LED Headlights",
          "Car Top Covers",
          "5D Floor Mats",
          "TPE Floor Mats",
          "Door Visors Airpress",
          "Custom Dashboard Mats",
          "Car Interior Accessories Pakistan",
        ],
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "1st Floor, Azhar Shaheed Auto Market, Kashmir Road, Saddar",
          "addressLocality": "Rawalpindi",
          "addressRegion": "Punjab",
          "postalCode": "46000",
          "addressCountry": "PK",
        },
        "geo": {
          "@type": "GeoCoordinates",
          "latitude": BUSINESS_CONFIG.geo.latitude,
          "longitude": BUSINESS_CONFIG.geo.longitude,
        },
        "hasMap": BUSINESS_CONFIG.googleMapsUrl,
        // Read from business.ts, like the hours printed on the page, so the two cannot drift apart.
        "openingHoursSpecification": [
          {
            "@type": "OpeningHoursSpecification",
            "dayOfWeek": BUSINESS_CONFIG.openingHours.daysOfWeek,
            "opens": BUSINESS_CONFIG.openingHours.opens,
            "closes": BUSINESS_CONFIG.openingHours.closes,
          },
        ],
        "sameAs": [
          BUSINESS_CONFIG.social.facebook,
          BUSINESS_CONFIG.social.instagram,
          BUSINESS_CONFIG.social.tiktok,
          BUSINESS_CONFIG.social.youtube,
          "https://www.google.com/search?kgmid=/g/11jhy2vn7_",
        ],
        "slogan": "Pakistan's Trusted Custom Car Poshish & Auto Accessories — COD All Pakistan",
      },
    ],
  };

  return (
    // suppressHydrationWarning: scripts add classes to <html> before React starts (ns-opened from
    // the opening scripts, here in <head> and on the home page), so its class list may differ
    // from the server's. It covers this one element's attributes only, not its children.
    <html lang="en" className={`${barlow.variable} ${barlowCondensed.variable}`} suppressHydrationWarning>
      <head>
        {/* Opening animation, once per visit: if the home page was already opened in this
            session, the overlay stays hidden for this whole document (src/utils/opening.ts). */}
        <script dangerouslySetInnerHTML={{ __html: OPENING_SEEN_CHECK_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(entityJsonLd) }}
        />
        {/* Vercel Web Analytics (free on Hobby): page views + referrers, no cookies */}
        <script defer src="/_vercel/insights/script.js" />
      </head>
      <body className="min-h-screen font-sans antialiased">
        {/* First focusable element: jumps past the header to <main id="main"> (in Providers). */}
        <a className="ns-skip" href="#main">
          Skip to content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
