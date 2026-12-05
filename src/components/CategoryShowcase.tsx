import React from "react";
import Link from "next/link";
import Image from "next/image";

import { ACTIVE_PRODUCTS_DATA, COLLECTION_PRODUCT_SLUGS } from "@/data/products";

/**
 * TOP COLLECTIONS — the 15 light-type collections customers shop by.
 * Counts come from the explicit slug map in src/data/products.ts
 * (COLLECTION_PRODUCT_SLUGS) — never invented. Every tile links to the shop
 * filtered to that collection. Empty collections are hidden from the grid
 * (2026-12-06): a wall of "Coming soon" tiles made the shop look unfinished.
 * They come back on their own once a product is mapped to them.
 */
interface TopCollection {
  id: string;
  name: string;
  image: string;
  href: string;
  /** Null = no matching product in the catalogue yet. */
  count: number | null;
}

// Zero products returns null; those collections are hidden from the grid.
const countWhere = (collectionId: string): number | null => {
  const count = ACTIVE_PRODUCTS_DATA.filter((p) =>
    (COLLECTION_PRODUCT_SLUGS[collectionId] ?? []).includes(p.slug)
  ).length;
  return count === 0 ? null : count;
};

// 2026-11-17 (sumair): EVERY tile links to its filtered collection page —
// a "Coming soon" (empty) tile used to link to plain /shop and show all 26
// products. Now it lands on its own empty page (0 products + category chip).
const collectionHref = (collectionId: string): string =>
  `/shop?category=${collectionId}`;

// Tile images are REAL photos from our own 26 new products (2026-11-17, sumair),
// not the old AuxLEDs-style renders. 8 tiles show a product from their own
// collection; the 7 empty ("Coming soon") tiles show the closest related product —
// except Car Perfumes (2026-11-18, sumair), which has its own generated category
// photo because no car-perfume products are in stock yet.
const TOP_COLLECTIONS: TopCollection[] = [
  {
    id: "car-covers",
    name: "Car Top Covers",
    image: "/images/products/top-cover-01.jpg",
    href: collectionHref("car-covers"),
    count: countWhere("car-covers"),
  },
  {
    id: "air-press",
    name: "Door Visors & Air Press",
    image: "/images/products/airpress-clip-on-01.jpg",
    href: collectionHref("air-press"),
    count: countWhere("air-press"),
  },
  {
    id: "floor-mats",
    name: "Floor & TP Mats",
    image: "/images/products/7d-floor-mats-premium.jpg",
    href: collectionHref("floor-mats"),
    count: countWhere("floor-mats"),
  },
  {
    id: "dashboard-mats",
    name: "Dashboard Mats",
    image: "/images/products/dashboard-velvet-mat-01.jpg",
    href: collectionHref("dashboard-mats"),
    count: countWhere("dashboard-mats"),
  },
  {
    id: "sunshades-curtains",
    name: "Sunshades & Curtains",
    image: "/images/products/window-curtains-mesh-01.jpg",
    href: collectionHref("sunshades-curtains"),
    count: countWhere("sunshades-curtains"),
  },
  {
    id: "car-perfumes",
    name: "Car Perfumes",
    image: "/images/car-perfumes.jpg",
    href: collectionHref("car-perfumes"),
    count: countWhere("car-perfumes"),
  },
  {
    id: "ambient-lights",
    name: "Ambient Lights",
    image: "/images/products/premium-auto-led-interior-light-kit-1.jpg",
    href: collectionHref("ambient-lights"),
    count: countWhere("ambient-lights"),
  },
  {
    id: "auxpods",
    name: "Pods - Auxiliary Lighting",
    image: "/images/products/4x4-led-off-road-light-bar-4-lens-1.jpg",
    href: collectionHref("auxpods"),
    count: countWhere("auxpods"),
  },
  {
    id: "low-beam",
    name: "Low Beam",
    image: "/images/products/y6-h4-mini-projector-lens-1.jpg",
    href: collectionHref("low-beam"),
    count: countWhere("low-beam"),
  },
  {
    id: "high-beam",
    name: "High Beam",
    image: "/images/products/rego-racing-h4-led-headlights-1.jpg",
    href: collectionHref("high-beam"),
    count: countWhere("high-beam"),
  },
  {
    id: "fog-lights",
    name: "Fog Lights",
    image: "/images/products/led-off-road-light-bar-5-lens-1.jpg",
    href: collectionHref("fog-lights"),
    count: countWhere("fog-lights"),
  },
  {
    id: "parking-lights",
    name: "Parking Lights",
    image: "/images/products/premium-t10-led-bulbs-ultra-bright-1.jpg",
    href: collectionHref("parking-lights"),
    count: countWhere("parking-lights"),
  },
  {
    id: "cabin-lights",
    name: "Cabin Lights",
    image: "/images/products/super-bright-led-interior-dome-lights-1.jpg",
    href: collectionHref("cabin-lights"),
    count: countWhere("cabin-lights"),
  },
  {
    id: "turn-signal",
    name: "Turn Signal",
    image: "/images/products/super-bright-t10-led-bulbs-1.jpg",
    href: collectionHref("turn-signal"),
    count: countWhere("turn-signal"),
  },
  {
    id: "dynamic-side-mirrors",
    name: "Dynamic Side Mirrors",
    image: "/images/products/sh-pro-two-colour-led-headlight-1.jpg",
    href: collectionHref("dynamic-side-mirrors"),
    count: countWhere("dynamic-side-mirrors"),
  },
  {
    id: "license-plate",
    name: "License Plate",
    image: "/images/products/premium-t10-led-canbus-bulbs-8000k-1.jpg",
    href: collectionHref("license-plate"),
    count: countWhere("license-plate"),
  },
  {
    id: "brake-lights",
    name: "Brake Lights",
    image: "/images/products/t10-led-bulbs-super-bright-1.jpg",
    href: collectionHref("brake-lights"),
    count: countWhere("brake-lights"),
  },
  {
    id: "fender-lights",
    name: "Fender Lights",
    image: "/images/products/premium-t10-led-bulbs-ultra-bright-ceramic-1.jpg",
    href: collectionHref("fender-lights"),
    count: countWhere("fender-lights"),
  },
  {
    id: "reverse-lights",
    name: "Reverse Lights",
    image: "/images/products/t10-led-bulbs-premium-1.jpg",
    href: collectionHref("reverse-lights"),
    count: countWhere("reverse-lights"),
  },
  {
    id: "motorcycle-leds",
    name: "Motorcycle Leds",
    image: "/images/products/rego-motorcycle-led-headlight-1.jpg",
    href: collectionHref("motorcycle-leds"),
    count: countWhere("motorcycle-leds"),
  },
];

// Only collections that have at least one product are shown.
const VISIBLE_COLLECTIONS = TOP_COLLECTIONS.filter((c) => c.count !== null);

export const CategoryShowcase: React.FC = () => {
  return (
    <section id="categories" className="py-10 sm:py-14 bg-white dark:bg-carbon-900 border-b border-gray-200 dark:border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div data-reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6 sm:mb-8">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-carbon-900 dark:text-white uppercase tracking-tight">
              Top Collections
            </h2>
            <span aria-hidden="true" className="ha-accent mt-2 block h-1 w-12 rounded-full bg-red-600" />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Shop by category — top covers, mats, LED lights &amp; more.
            </p>
          </div>
          <Link
            href="/shop"
            className="text-xs sm:text-sm font-bold text-red-brand hover:text-red-dark uppercase tracking-wider transition-colors"
          >
            View All Products
          </Link>
        </div>

        <div data-reveal-stagger className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5 lg:gap-6">
          {VISIBLE_COLLECTIONS.map((collection) => (
            <Link
              key={collection.id}
              href={collection.href}
              className="group flex flex-col items-center gap-2.5 sm:gap-3 w-full min-w-0"
            >
              <div className="relative w-full aspect-square max-w-[200px] mx-auto rounded-2xl overflow-hidden bg-gray-100 dark:bg-white/5 border-2 border-gray-200 dark:border-white/10 group-hover:border-red-brand transition-all duration-300 shadow-sm group-hover:shadow-card-hover group-hover:-translate-y-1 group-active:scale-[0.96]">
                <Image
                  src={collection.image}
                  alt={collection.name}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 180px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none" />
              </div>

              <span className="text-xs sm:text-sm font-bold text-carbon-900 dark:text-white group-hover:text-red-brand transition-colors text-center leading-snug px-1 w-full">
                {collection.name}
              </span>
              <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 -mt-1.5">
                {collection.count} {collection.count === 1 ? "product" : "products"}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
