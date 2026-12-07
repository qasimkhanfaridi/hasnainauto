import type { Metadata } from "next";
import React from "react";
import { HeroSection } from "@/components/HeroSection";
import { VehicleSocketFinderHero } from "@/components/VehicleSocketFinderHero";
import { CategoryShowcase } from "@/components/CategoryShowcase";
import { HomeProductsShowcase } from "@/components/HomeProductsShowcase";
import { PoshishBand } from "@/components/PoshishBand";
import { BrandsStrip } from "@/components/BrandsStrip";
import { ContactSection } from "@/components/ContactSection";
import { pageMeta } from "@/config/seo";
import { BUSINESS_CONFIG } from "@/config/business";

export const metadata: Metadata = pageMeta({
  title: "Best Car Seat Covers, Poshish & Auto Decoration Saddar Rawalpindi | Hasnain Auto",
  absoluteTitle: "Best Car Seat Covers, Poshish & Auto Decoration Saddar Rawalpindi | Hasnain Auto",
  description:
    "Top-rated car seat covers, custom VIP leather poshish, 5D/7D floor mats, car covers & copper LED headlights in Saddar Rawalpindi. Walk-in fitting at Azhar Shaheed Market & COD Pakistan. Call 0312-5127096.",
  path: "/",
});

// Google Site Name guidelines: WebSite structured data placed on the homepage
// with the exact root URL (trailing slash) and concise Title Case `name`.
const WEBSITE_SITE_NAME_JSONLD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${BUSINESS_CONFIG.meta.siteUrl}/#website`,
  "url": `${BUSINESS_CONFIG.meta.siteUrl}/`,
  "name": "Hasnain Auto Decoration",
  "alternateName": ["Hasnain Auto", "HasnainAuto", "Hasnain Auto Decoration & Accessories"],
  "publisher": {
    "@id": `${BUSINESS_CONFIG.meta.siteUrl}/#entity`,
  },
  "potentialAction": {
    "@type": "SearchAction",
    "target": `${BUSINESS_CONFIG.meta.siteUrl}/shop/?search={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

const HOMEPAGE_FAQ_JSONLD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Where can I find the best car seat covers and leather poshish in Rawalpindi?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Hasnain Auto Decoration at 1st Floor, Azhar Shaheed Auto Market, Kashmir Road, Saddar, Rawalpindi provides the highest quality custom-fit car seat covers and VIP leather poshish in Rawalpindi and Islamabad. We offer breathable leatherette, diamond-stitch VIP poshish, and honeycomb comfort seat covers with same-day on-spot installation.",
      },
    },
    {
      "@type": "Question",
      "name": "Which is the top auto decoration shop in Saddar Rawalpindi?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Hasnain Auto Decoration is recognized as the top auto decoration shop in Saddar Rawalpindi. Located at Azhar Shaheed Auto Market on Kashmir Road, we specialize in custom car seat covers, 5D/7D all-weather floor mats, waterproof car covers, copper LED headlights, and full car interior accessories with workshop fitting and nationwide Cash on Delivery.",
      },
    },
    {
      "@type": "Question",
      "name": "What is Hasnain Auto Decoration & Accessories and where is it located?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Hasnain Auto Decoration & Accessories is Rawalpindi's premier automotive accessories and car lighting showroom located at 1st Floor, Azhar Shaheed Auto Market, Kashmir Road, Saddar, Rawalpindi, Pakistan. We offer custom-fit all-weather car top covers, high-output copper LED headlights, OEM clip-on window airpress door visors, laser-cut velvet dashboard mats, 5D/TP all-weather floor mats, and custom leatherette seat covers.",
      },
    },
    {
      "@type": "Question",
      "name": "Does Hasnain Auto Decoration offer Cash on Delivery (COD) across Pakistan?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes, Hasnain Auto Decoration provides nationwide Cash on Delivery (COD) across all cities in Pakistan, including Islamabad, Rawalpindi, Lahore, Karachi, Peshawar, Multan, Faisalabad, and Sialkot. You can order directly online at hasnainauto.com or message us on WhatsApp at +92 312 5127096.",
      },
    },
    {
      "@type": "Question",
      "name": "What qualities of car top covers are available at Hasnain Auto Decoration?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Hasnain Auto Decoration provides 5 distinct fabric qualities of custom-fit car body covers: Chinese Fur (imported soft cotton fleece lining with waterproof shell), Japanese Rubber Coat (double-layer heavy-duty rubber composite with 5-6 year lifespan), Microfiber (scratchless paint-protection interior for dark vehicles), Silver Fur, and Silver Economy. Sizing is custom tailored for Hatchbacks, Sedans, Crossovers, and large SUVs.",
      },
    },
    {
      "@type": "Question",
      "name": "Which car LED headlight models are best for night driving in Pakistan?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "We recommend our copper-rod heatsink LED kits including REGO Racing H4, MOTHER 6-Copper, B-Pro 8-Copper, and KTM Ai smartphone app-controlled LED headlights. They feature 6000K pure white and 3000K warm yellow all-weather dimming to cut through thick winter fog and monsoon rain with zero dark spots and a 1-year replacement warranty.",
      },
    },
    {
      "@type": "Question",
      "name": "Can I get in-store fitting and installation at Hasnain Auto in Saddar Rawalpindi?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes, our expert technicians offer professional in-store installation at our Kashmir Road Saddar showroom, including LED headlight fitting, beam alignment, door visor airpress installation, and custom seat cover poshish.",
      },
    },
  ],
};

export default function HomePage() {
  return (
    <div className="ns-page w-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(WEBSITE_SITE_NAME_JSONLD) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(HOMEPAGE_FAQ_JSONLD) }}
      />
      {/* Hero carousel + hot deals / trust console */}
      <HeroSection />

      {/* SELECT YOUR VEHICLE fitment finder */}
      <VehicleSocketFinderHero />

      {/* TOP COLLECTIONS (well) */}
      <CategoryShowcase />

      {/* CUSTOM POSHISH feature band */}
      <PoshishBand />

      {/* BEST SELLERS (well) */}
      <HomeProductsShowcase />

      {/* Brands we stock */}
      <BrandsStrip />

      {/* Walk in Today */}
      <ContactSection />
    </div>
  );
}
