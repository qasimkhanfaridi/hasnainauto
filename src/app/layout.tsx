import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./showroom.css";
import { barlow, barlowCondensed } from "./fonts";
import { Providers } from "@/components/Providers";
import { BUSINESS_CONFIG } from "@/config/business";

export const viewport: Viewport = {
  themeColor: "#0B0D11",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: {
    default: "Custom Car Poshish, Seat Covers & Auto Accessories Pakistan | Hasnain Auto",
    template: "%s | Hasnain Auto Decoration",
  },
  description:
    "Pakistan's trusted custom car poshish & seat covers with 5-year stitching warranty. Hand-fitted leather poshish, 5D/7D floor mats, car covers & copper LED headlights. Walk-in Rawalpindi or COD delivery all Pakistan. Call 0312-5127096.",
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
    title: "Custom Car Poshish, Seat Covers & Auto Accessories Pakistan | Hasnain Auto",
    description:
      "Pakistan's trusted custom car poshish & seat covers with 5-year stitching warranty. Hand-fitted leather poshish, floor mats, car covers & copper LED headlights. COD delivery all Pakistan.",
    siteName: "Hasnain Auto Decoration",
    images: [
      {
        url: "/images/products/rego-racing-led-01.jpg",
        width: 1200,
        height: 630,
        alt: "Hasnain Auto Decoration & Accessories Saddar Rawalpindi",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Custom Car Poshish & Auto Accessories Pakistan | Hasnain Auto",
    description:
      "Custom car poshish with 5-year warranty, copper LED headlights, floor mats & car covers. Walk-in Rawalpindi or COD delivery all Pakistan.",
    images: ["/images/products/rego-racing-led-01.jpg"],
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
          "Pakistan's trusted custom car poshish & auto accessories shop. Hand-stitched leather seat covers with 5-year warranty, custom-fit car top covers, copper LED headlights, 5D/TP floor mats, dashboard mats & airpress. Walk-in workshop Rawalpindi or COD delivery across Pakistan.",
        "url": BUSINESS_CONFIG.meta.siteUrl,
        "logo": {
          "@type": "ImageObject",
          "url": `${BUSINESS_CONFIG.meta.siteUrl}/icon-512x512.png`,
          "width": 512,
          "height": 512,
        },
        "image": [
          `${BUSINESS_CONFIG.meta.siteUrl}/images/products/top-cover-marketing-01.jpg`,
          `${BUSINESS_CONFIG.meta.siteUrl}/images/hasnain-auto-logo-lockup.jpg`,
        ],
        "telephone": BUSINESS_CONFIG.phone,
        "priceRange": "Rs. 1,000 - Rs. 50,000",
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
          "TP Floor Mats",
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
          "latitude": 33.5920197,
          "longitude": 73.0514102,
        },
        "hasMap": "https://maps.google.com/?q=Azhar+Shaheed+Auto+Market+Kashmir+Road+Saddar+Rawalpindi",
        "openingHoursSpecification": [
          {
            "@type": "OpeningHoursSpecification",
            "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
            "opens": "10:30",
            "closes": "22:00",
          },
          {
            "@type": "OpeningHoursSpecification",
            "dayOfWeek": "Sunday",
            "opens": "13:00",
            "closes": "20:00",
          },
        ],
        "sameAs": [
          BUSINESS_CONFIG.social.facebook,
          BUSINESS_CONFIG.social.tiktok,
          BUSINESS_CONFIG.social.instagram,
          "https://www.google.com/search?kgmid=/g/11jhy2vn7_",
        ],
        "slogan": "Pakistan's Trusted Custom Car Poshish & Auto Accessories — COD All Pakistan",
      },
    ],
  };

  return (
    <html lang="en" className={`${barlow.variable} ${barlowCondensed.variable}`}>
      <head>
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
