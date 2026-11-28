import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { BUSINESS_CONFIG } from "@/config/business";

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: {
    default: "Hasnain Auto Decoration & Accessories | Saddar, Rawalpindi",
    template: "%s | Hasnain Auto Decoration",
  },
  description:
    "Hasnain Auto Decoration, Saddar Rawalpindi — waterproof car top covers, copper LED headlights, OEM airpress, laser-cut dashboard mats, 5D/TP floor mats & seat covers. COD Pakistan.",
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
    title: "Hasnain Auto Decoration & Accessories | Saddar, Rawalpindi",
    description:
      "Hasnain Auto Decoration in Saddar, Rawalpindi: car top covers, copper LED headlights, airpress, dashboard mats, 5D/TP mats & workshop installation. COD Pakistan.",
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
    title: "Hasnain Auto Decoration & Accessories | Saddar Rawalpindi",
    description:
      "Car top covers, copper LED headlights, OEM airpress, velvet dashboard mats & 5D/TP floor mats in Saddar, Rawalpindi. COD Pakistan.",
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
          "Rawalpindi's premier auto accessories and car decoration showroom in Saddar. Custom-fit car top covers, copper LED headlights, laser-cut dashboard mats, OEM clip-on airpress, 5D/TP floor mats, and expert workshop installation. Cash on Delivery across Pakistan.",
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
          { "@type": "City", "name": "Rawalpindi" },
          { "@type": "City", "name": "Islamabad" },
          { "@type": "AdministrativeArea", "name": "Punjab" },
          { "@type": "Country", "name": "Pakistan" },
        ],
        "knowsAbout": [
          "Car LED Headlights",
          "Car Top Covers",
          "Door Visors Airpress",
          "Custom Dashboard Mats",
          "Magnetic Car Sunshades",
          "5D Floor Mats",
          "TP Floor Mats",
          "Car Seat Covers & Poshish",
          "Auto Decoration Saddar Rawalpindi",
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
        "slogan": "Rawalpindi's Leading Automotive Accessories & Car Lighting Center",
      },
    ],
  };

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(entityJsonLd) }}
        />
      </head>
      <body className="min-h-screen bg-surface-200 text-carbon-900 font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
