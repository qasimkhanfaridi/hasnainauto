import React from "react";
import Link from "next/link";
import { CategoryShowcase } from "@/components/CategoryShowcase";
import { ACTIVE_CATEGORIES_DATA, collectionProducts } from "@/data/products";
import { NAV_CATEGORIES, NAV_EXTRA_PAGES } from "@/config/navigation";
import { collectionPageProducts, getCollectionPage } from "@/data/collections-seo";
import { ChevronRight } from "lucide-react";

import type { Metadata } from "next";
import { pageMeta } from "@/config/seo";
import { BUSINESS_CONFIG } from "@/config/business";

export const metadata: Metadata = pageMeta({
  title: "All Categories: Poshish, Covers, Mats & LEDs",
  description:
    "Browse every department at Hasnain Auto, Saddar Rawalpindi: custom poshish, car top covers, airpress, dashboard mats, curtains, 5D/TPE mats and LED lights.",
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

/**
 * "All product lines" (2026-12-08): a department (CATEGORIES_DATA) is not a
 * /shop filter, only a collection is (?category=led-lights opened the
 * unfiltered shop). So each department gets the live collections from
 * src/config/navigation.ts that hold its products, and every link goes to one
 * of them. A department with no live products (or none in a collection) is
 * left out, so it is never shown or counted.
 *
 * Extra pages (28 Dec 2026): the collection pages that are not menu categories (budget LED
 * headlights, the LIU HJG range) get a chip in the department that holds their products.
 */
const DEPARTMENTS = ACTIVE_CATEGORIES_DATA.map((dept) => ({
  ...dept,
  collections: NAV_CATEGORIES.filter((c) => collectionProducts(c.id).some((p) => p.category === dept.id)),
  extraPages: NAV_EXTRA_PAGES.filter(
    (page) => getCollectionPage(page.slug) && collectionPageProducts(page.slug).some((p) => p.category === dept.id)
  ),
})).filter((dept) => dept.collections.length > 0);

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
      {DEPARTMENTS.length > 0 && (
        <section className="ns-well" aria-labelledby="linesTitle">
          <div className="ns-wrap">
            <header className="ns-sec-hd">
              <div>
                <p className="ns-eyebrow">
                  <i className="ns-slashes" aria-hidden="true" />
                  {DEPARTMENTS.length} {DEPARTMENTS.length === 1 ? "department" : "departments"}
                </p>
                <h2 className="ns-h2" id="linesTitle">
                  All product <em>lines</em>
                </h2>
                <i className="ns-drl" aria-hidden="true" />
              </div>
            </header>
            <ul className="ns-lines">
              {DEPARTMENTS.map((dept) => {
                // One collection (Custom Poshish, Floor & TP Mats): the name and
                // its descriptive chips all open that collection. Several (LED
                // lights, exterior): no single filter fits the name, so it is a
                // plain heading and the chips are the collections themselves.
                const only = dept.collections.length === 1 ? dept.collections[0] : null;
                return (
                  <li key={dept.id} className="ns-card">
                    <h3>
                      {only ? (
                        <Link href={only.href} className="ns-lines__hd">
                          <span>{dept.name}</span>
                          <ChevronRight className="ns-i" aria-hidden="true" />
                        </Link>
                      ) : (
                        <span className="ns-lines__hd">{dept.name}</span>
                      )}
                    </h3>
                    <div className="ns-lines__subs">
                      {only
                        ? dept.subcategories.map((sub) => (
                            <Link key={sub} href={only.href}>
                              <span className="ns-fchip">{sub}</span>
                            </Link>
                          ))
                        : dept.collections.map((c) => (
                            <Link key={c.id} href={c.href}>
                              <span className="ns-fchip">{c.name}</span>
                            </Link>
                          ))}
                      {dept.extraPages.map((page) => (
                        <Link key={page.slug} href={page.href}>
                          <span className="ns-fchip">{page.name}</span>
                        </Link>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {/* Every live product as a plain link (SEO audit 16 Dec 2026): Google had found 24 product
          pages but not crawled them. Every page links here, so each product is two steps from any page. */}
      <section className="ns-well" aria-labelledby="allProductsTitle">
        <div className="ns-wrap">
          <header className="ns-sec-hd">
            <div>
              <h2 className="ns-h2" id="allProductsTitle">
                All <em>products</em>
              </h2>
              <i className="ns-drl" aria-hidden="true" />
            </div>
          </header>
          <ul className="ns-lines">
            {NAV_CATEGORIES.map((c) => (
              <li key={c.id} className="ns-card">
                <h3>
                  <Link href={c.href} className="ns-lines__hd">
                    <span>{c.name}</span>
                    <ChevronRight className="ns-i" aria-hidden="true" />
                  </Link>
                </h3>
                <ul className="ns-lines__items">
                  {collectionProducts(c.id).map((p) => (
                    <li key={p.slug}>
                      <Link href={`/product/${p.slug}/`}>{p.name}</Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
