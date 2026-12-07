import React from "react";
import Link from "next/link";
import { CategoryShowcase } from "@/components/CategoryShowcase";
import { ACTIVE_CATEGORIES_DATA } from "@/data/products";
import { NAV_CATEGORIES } from "@/config/navigation";
import { ChevronRight } from "lucide-react";

import type { Metadata } from "next";
import { pageMeta } from "@/config/seo";
import { BUSINESS_CONFIG } from "@/config/business";

export const metadata: Metadata = pageMeta({
  title: "Car Accessories, Top Covers, Mats & LED Departments",
  description:
    "Explore car accessory departments at Hasnain Auto Decoration, Saddar Rawalpindi: waterproof car top covers, airpress, dashboard mats, curtains, 5D/TP mats & copper LEDs.",
  path: "/categories/",
});

const COLLECTION_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "name": "Hasnain Auto Decoration & Accessories Departments",
  "url": `${BUSINESS_CONFIG.meta.siteUrl}/categories/`,
  "isPartOf": { "@id": `${BUSINESS_CONFIG.meta.siteUrl}/#website` },
  "about": { "@id": `${BUSINESS_CONFIG.meta.siteUrl}/#entity` },
};

export default function CategoriesPage() {
  return (
    <div className="ns-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(COLLECTION_SCHEMA) }}
      />
      <header className="ns-pagehd">
        <div className="ns-wrap">
          <nav aria-label="Breadcrumb">
            <ol className="ns-crumbs">
              <li><Link href="/">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><span aria-current="page">Categories</span></li>
            </ol>
          </nav>
          <h1 className="ns-h1">
            Shop by <em>Category</em>
          </h1>
          <i className="ns-drl" aria-hidden="true" />
          <p className="ns-pagehd__meta">
            <b>{NAV_CATEGORIES.length}</b> {NAV_CATEGORIES.length === 1 ? "category" : "categories"} of LED lighting, interior and
            exterior accessories.
          </p>
        </div>
      </header>

      <CategoryShowcase />

      {/* All product lines */}
      {ACTIVE_CATEGORIES_DATA.length > 0 && (
        <section className="ns-well" aria-labelledby="linesTitle">
          <div className="ns-wrap">
            <header className="ns-sec-hd">
              <div>
                <p className="ns-eyebrow">
                  <i className="ns-slashes" aria-hidden="true" />
                  {ACTIVE_CATEGORIES_DATA.length} departments
                </p>
                <h2 className="ns-h2" id="linesTitle">
                  All product <em>lines</em>
                </h2>
                <i className="ns-drl" aria-hidden="true" />
              </div>
            </header>
            <ul className="ns-lines">
              {ACTIVE_CATEGORIES_DATA.map((cat) => (
                <li key={cat.id} className="ns-card">
                  <Link href={`/shop?category=${cat.slug}`} className="ns-lines__hd">
                    <span>{cat.name}</span>
                    <ChevronRight className="ns-i" aria-hidden="true" />
                  </Link>
                  <div className="ns-lines__subs">
                    {cat.subcategories.map((sub, idx) => (
                      <Link key={idx} href={`/shop?category=${cat.slug}`}>
                        <span className="ns-fchip">{sub}</span>
                      </Link>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}
