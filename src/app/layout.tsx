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
    template: "%s | Hasnain Auto Rawalpindi",
  },
  description:
    "Rawalpindi's premier auto accessories showroom in Saddar. Custom leatherette seat covers, 20,000 LM LED headlights, 7D floor mats, Octa-Core Android panels, ambient lighting & expert workshop installation. Order via WhatsApp.",
  keywords: BUSINESS_CONFIG.meta.keywords,
  authors: [{ name: "Hasnain Auto Decoration" }],
  creator: "Hasnain Auto Decoration",
  metadataBase: new URL(BUSINESS_CONFIG.meta.siteUrl),
  openGraph: {
    type: "website",
    locale: "en_PK",
    url: BUSINESS_CONFIG.meta.siteUrl,
    title: "Hasnain Auto Decoration & Accessories | Saddar, Rawalpindi",
    description:
      "Upgrade your vehicle with premium automotive interior, exterior, lighting, and multimedia accessories. WhatsApp ordering & direct store installation in Saddar Rawalpindi.",
    siteName: BUSINESS_CONFIG.name,
    images: [
      {
        url: "/images/products/rego-racing-led-01.jpg",
        width: 1200,
        height: 630,
        alt: "Rego Racing LED headlights at Hasnain Auto Saddar Rawalpindi",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hasnain Auto Decoration & Accessories",
    description: "Premium car accessories and decoration showroom in Saddar, Rawalpindi. WhatsApp orders available.",
    images: ["/images/products/rego-racing-led-01.jpg"],
  },
  robots: {
    index: true,
    follow: true,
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
        "logo": `${BUSINESS_CONFIG.meta.siteUrl}/images/hasnain-auto-logo-lockup.jpg`,
        "image": `${BUSINESS_CONFIG.meta.siteUrl}/images/products/top-cover-marketing-01.jpg`,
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
      {
        "@type": "WebSite",
        "@id": `${BUSINESS_CONFIG.meta.siteUrl}/#website`,
        "url": BUSINESS_CONFIG.meta.siteUrl,
        "name": "Hasnain Auto Decoration & Accessories",
        "alternateName": "Hasnain Auto Decoration",
        "publisher": {
          "@id": `${BUSINESS_CONFIG.meta.siteUrl}/#entity`,
        },
        "potentialAction": {
          "@type": "SearchAction",
          "target": `${BUSINESS_CONFIG.meta.siteUrl}/shop?search={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  // FAQ Schema structured data for Google Search rich snippets & ChatGPT / AI Search
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "What is Hasnain Auto Decoration & Accessories and where is it located?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Hasnain Auto Decoration & Accessories is Rawalpindi's premier automotive accessories and car lighting showroom located at 1st Floor, Azhar Shaheed Auto Market, Kashmir Road, Saddar, Rawalpindi, Pakistan. We offer custom-fit all-weather car top covers, high-output copper LED headlights, OEM clip-on window airpress door visors, laser-cut velvet dashboard mats, 5D/TP all-weather floor mats, and custom leatherette seat covers."
        }
      },
      {
        "@type": "Question",
        "name": "Does Hasnain Auto offer Cash on Delivery (COD) across Pakistan?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, Hasnain Auto provides nationwide Cash on Delivery (COD) across all cities in Pakistan, including Islamabad, Rawalpindi, Lahore, Karachi, Peshawar, Multan, Faisalabad, and Sialkot. You can order directly online at hasnainauto.com or message us on WhatsApp at +92 312 5127096."
        }
      },
      {
        "@type": "Question",
        "name": "What qualities of car top covers are available at Hasnain Auto?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Hasnain Auto provides 5 distinct fabric qualities of custom-fit car body covers: Chinese Fur (imported soft cotton fleece lining with waterproof shell), Japanese Rubber Coat (double-layer heavy-duty rubber composite with 5-6 year lifespan), Microfiber (scratchless paint-protection interior for dark vehicles), Silver Fur, and Silver Economy. Sizing is custom tailored for Hatchbacks, Sedans, Crossovers, and large SUVs."
        }
      },
      {
        "@type": "Question",
        "name": "Which car LED headlight models are best for night driving in Pakistan?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "We recommend our copper-rod heatsink LED kits including REGO Racing H4, MOTHER 6-Copper, B-Pro 8-Copper, and KTM Ai smartphone app-controlled LED headlights. They feature 6000K pure white and 3000K warm yellow all-weather dimming to cut through thick winter fog and monsoon rain with zero dark spots and a 1-year replacement warranty."
        }
      },
      {
        "@type": "Question",
        "name": "Can I get in-store fitting and installation at Hasnain Auto in Saddar Rawalpindi?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, our expert technicians offer professional in-store installation at our Kashmir Road Saddar showroom, including LED headlight fitting, beam alignment, door visor airpress installation, and custom seat cover poshish."
        }
      }
    ]
  };

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(entityJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      </head>
      <body className="min-h-screen bg-surface-200 text-carbon-900 font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
