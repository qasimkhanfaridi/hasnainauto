import type { Metadata } from "next";
import React from "react";
import { HeroSection } from "@/components/HeroSection";
import { VehicleSocketFinderHero } from "@/components/VehicleSocketFinderHero";
import { CategoryShowcase } from "@/components/CategoryShowcase";
import { HomeProductsShowcase } from "@/components/HomeProductsShowcase";
import { PoshishBand } from "@/components/PoshishBand";
import { BrandsStrip } from "@/components/BrandsStrip";
import { ContactSection } from "@/components/ContactSection";
import { OpeningOnce } from "@/components/OpeningOnce";
import { pageMeta } from "@/config/seo";
import { BUSINESS_CONFIG } from "@/config/business";
import { DELIVERY_RULE } from "@/utils/delivery";
import { OPENING_INLINE_SCRIPT } from "@/utils/opening";
import { POSHISH_MADE_TO_ORDER_PHRASE } from "@/utils/poshish";
import { ACTIVE_PRODUCTS_DATA, SEAT_COVER_QUALITIES } from "@/data/products";

/*
 * Homepage copy (SEO audit 8 Dec 2026, HA-02 / HA-06 / HA-10). Every fact below is read
 * from src/config/business.ts and src/data/products.ts (address, hours, poshish grades and
 * prices, warranties), so nothing here is typed twice. The delivery charge comes from
 * src/utils/delivery.ts (owner's rule, 22 Dec 2026: free from Rs 3,000, otherwise Rs 250).
 */
const { address, openingHours } = BUSINESS_CONFIG;
/** "+923125127096" -> "0312-5127096" (same format as the footer). */
const PHONE_LOCAL = `0${BUSINESS_CONFIG.phoneRaw.slice(3, 6)}-${BUSINESS_CONFIG.phoneRaw.slice(6)}`;
const rs = (n: number) => `Rs ${n.toLocaleString("en-PK")}`;

const GRADES = SEAT_COVER_QUALITIES;
const POSHISH_FROM = Math.min(...GRADES.map((g) => g.hatchbackPrice));
const POSHISH_WARRANTY = ACTIVE_PRODUCTS_DATA.find((p) => p.isSeatCover && p.warranty)?.warranty;
const LED_WARRANTY = ACTIVE_PRODUCTS_DATA.find((p) => p.category === "led-lights" && p.warranty)?.warranty;
const SHOP_ADDRESS = address.full.replace(/, Pakistan$/, "");

export const metadata: Metadata = pageMeta({
  title: "Car Poshish & Seat Covers Saddar, Rawalpindi",
  absoluteTitle: "Car Poshish & Seat Covers Saddar, Rawalpindi | Hasnain Auto",
  description: `Custom car poshish (seat covers) in ${GRADES.length} grades, car top covers, LED headlights & TPE floor mats. Fitting at our Saddar, Rawalpindi shop. COD across Pakistan.`,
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

/** Visible on the page (FAQ section) and in the FAQPage JSON-LD, from this one list. */
const HOME_FAQ: { q: string; a: string }[] = [
  {
    q: "Where is Hasnain Auto Decoration in Rawalpindi?",
    a: `${BUSINESS_CONFIG.name} is at ${SHOP_ADDRESS}. Opening hours: ${openingHours.days.toLowerCase()}, ${openingHours.hours}. Call or WhatsApp ${PHONE_LOCAL}.`,
  },
  {
    q: "How much does car poshish cost?",
    a: `Custom poshish (seat covers) comes in ${GRADES.length} grades. Price per set, hatchback / sedan: ${GRADES.map(
      (g) => `${g.label} ${rs(g.hatchbackPrice)} / ${rs(g.sedanPrice)}`
    ).join(", ")}. SUV and 4x4 sets are priced on WhatsApp.${
      POSHISH_WARRANTY ? ` Every grade has a ${POSHISH_WARRANTY.toLowerCase()}.` : ""
    }`,
  },
  {
    q: "Do you fit LED headlights and poshish at the shop?",
    a: `Yes. LED headlight kits are fitted free with beam calibration at our ${address.area} workshop, and custom poshish has walk-in fitting at the shop. Poshish is ${POSHISH_MADE_TO_ORDER_PHRASE}. Other accessories can be fitted there too.`,
  },
  {
    q: "Do you deliver across Pakistan?",
    a: `Yes. Order on this site or on WhatsApp and pay Cash on Delivery anywhere in ${address.country}. Our dispatch team calls your number to verify the order before dispatch. ${DELIVERY_RULE}`,
  },
  ...(LED_WARRANTY
    ? [
        {
          q: "What warranty do LED lights have?",
          a: `LED lights carry a ${LED_WARRANTY}, except these: the Blaze 2000 has a 6-month warranty, and the M8 Pro and three LIU HJG lights (H-P115, S124 and J-C20) have no warranty. Claims are checked on inspection; water damage, accidents and theft are not covered.`,
        },
      ]
    : []),
];

const HOMEPAGE_FAQ_JSONLD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": HOME_FAQ.map(({ q, a }) => ({
    "@type": "Question",
    "name": q,
    "acceptedAnswer": { "@type": "Answer", "text": a },
  })),
};

export default function HomePage() {
  return (
    <div className="ns-page w-full">
      {/* Opening animation: once per browser session, 1.5 seconds (owner, 25 Dec 2026).
          The inline script runs before the overlay below exists, so on a later full load in
          the same session the overlay is never painted. <OpeningOnce /> covers coming back
          by a link inside the site, where React draws the overlay again without the script.
          Timings: src/app/showroom.css (.ns-opening) and the letter and particle delays below. */}
      <script dangerouslySetInnerHTML={{ __html: OPENING_INLINE_SCRIPT }} />
      <OpeningOnce />
      <div className="ns-opening" aria-hidden="true">
        <span className="ns-opening__shape ns-opening__shape--a" />
        <span className="ns-opening__shape ns-opening__shape--b" />
        <span className="ns-opening__shape ns-opening__shape--c" />
        <span className="ns-opening__shape ns-opening__shape--d" /><span className="ns-opening__ring" /><span className="ns-opening__ring ns-opening__ring--2" /><span className="ns-opening__spark ns-opening__spark--a" /><span className="ns-opening__spark ns-opening__spark--b" /><span className="ns-opening__spark ns-opening__spark--c" /><span className="ns-opening__particle" style={{ "--x": "-260px", "--y": "-180px", animationDelay: "0.38s" } as React.CSSProperties} /><span className="ns-opening__particle" style={{ "--x": "280px", "--y": "-160px", animationDelay: "0.39s" } as React.CSSProperties} /><span className="ns-opening__particle" style={{ "--x": "-300px", "--y": "40px", animationDelay: "0.4s" } as React.CSSProperties} /><span className="ns-opening__particle" style={{ "--x": "310px", "--y": "70px", animationDelay: "0.41s" } as React.CSSProperties} /><span className="ns-opening__particle" style={{ "--x": "-180px", "--y": "210px", animationDelay: "0.42s" } as React.CSSProperties} /><span className="ns-opening__particle" style={{ "--x": "210px", "--y": "220px", animationDelay: "0.43s" } as React.CSSProperties} /><span className="ns-opening__particle" style={{ "--x": "0px", "--y": "-280px", animationDelay: "0.44s" } as React.CSSProperties} /><span className="ns-opening__particle" style={{ "--x": "-90px", "--y": "-240px", animationDelay: "0.45s" } as React.CSSProperties} /><span className="ns-opening__particle" style={{ "--x": "120px", "--y": "-250px", animationDelay: "0.46s" } as React.CSSProperties} /><span className="ns-opening__particle" style={{ "--x": "-340px", "--y": "-60px", animationDelay: "0.47s" } as React.CSSProperties} /><span className="ns-opening__particle" style={{ "--x": "350px", "--y": "-30px", animationDelay: "0.48s" } as React.CSSProperties} /><span className="ns-opening__particle" style={{ "--x": "60px", "--y": "280px", animationDelay: "0.49s" } as React.CSSProperties} />
        <span className="ns-opening__ghost">HA</span>
        <span className="ns-opening__panel ns-opening__panel--a" /><span className="ns-opening__panel ns-opening__panel--b" /><span className="ns-opening__panel ns-opening__panel--c" /><span className="ns-opening__panel ns-opening__panel--d" /><span className="ns-opening__panel ns-opening__panel--e" /><span className="ns-opening__panel ns-opening__panel--f" /><div className="ns-opening__logo"><img src="/icon-512x512.png" alt="" /></div>
        <div className="ns-opening__name">
          {"HASNAIN".split("").map((letter, index) => (
            <span key={`h-${index}`} style={{ animationDelay: `${(0.85 + index * 0.05).toFixed(2)}s` }}>{letter}</span>
          ))}
          <i />
          {"AUTO".split("").map((letter, index) => (
            <b key={`a-${index}`} style={{ animationDelay: `${(1.25 + index * 0.05).toFixed(2)}s` }}>{letter}</b>
          ))}
        </div>
        <div className="ns-opening__tag">Decoration &amp; Accessories</div>
        <div className="ns-opening__line"><i /></div>
      </div>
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

      {/* The page's one H1 and a short intro: what the shop is, where, and how to buy */}
      <section className="ns-pagehd" aria-labelledby="homeTitle">
        <div className="ns-wrap">
          <p className="ns-eyebrow">
            <i className="ns-slashes" aria-hidden="true" />
            {BUSINESS_CONFIG.name}
          </p>
          <h1 className="ns-h1" id="homeTitle">
            Car Poshish, Seat Covers &amp; LED Headlights in <em>{address.area}, {address.city}</em>
          </h1>
          <i className="ns-drl" aria-hidden="true" />
          <p className="ns-posh__text">
            We are a car accessories shop and custom poshish workshop at {address.market}, {address.street},{" "}
            {address.area}, {address.city}. We make custom-fitted car poshish (seat covers) in {GRADES.length} grades, from{" "}
            {rs(POSHISH_FROM)} for a hatchback, and sell car top covers (parachute and waterproof), LED headlights and
            headlight projector lenses, 5D and TPE floor mats, airpress door visors and dashboard mats. Walk in for
            fitting at our {address.area} shop, or order online with Cash on Delivery anywhere in {address.country}.
          </p>
        </div>
      </section>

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

      {/* Questions (well): the same Q&As as the FAQPage JSON-LD above */}
      <section className="ns-well ns-well--faq" aria-labelledby="faqTitle">
        <div className="ns-wrap">
          <header className="ns-sec-hd">
            <div>
              <p className="ns-eyebrow">
                <i className="ns-slashes" aria-hidden="true" />
                {HOME_FAQ.length} questions
              </p>
              <h2 className="ns-h2" id="faqTitle">
                Common <em>Questions</em>
              </h2>
              <i className="ns-drl" aria-hidden="true" />
            </div>
          </header>
          <div className="ns-desc ns-desc--center">
            {HOME_FAQ.map(({ q, a }) => (
              <React.Fragment key={q}>
                <h3>{q}</h3>
                <p>{a}</p>
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
