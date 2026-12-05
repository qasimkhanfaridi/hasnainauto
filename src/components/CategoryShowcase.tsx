import React from "react";
import Link from "next/link";
import Image from "next/image";

import { NAV_GROUPS } from "@/config/navigation";

/**
 * TOP COLLECTIONS: the categories customers shop by, as photo tiles.
 * The list, photos and live product counts come from src/config/navigation.ts
 * (one list shared with the header menu and footer; counts are computed from
 * the catalogue, never invented). Categories with no products are left out
 * there, so no tile ever says "Coming soon" or links to an empty page.
 * Tile photos are real photos of our own products (2026-11-17, sumair).
 * Order here: interior & exterior first (poshish, covers, mats), then lighting.
 */
const VISIBLE_COLLECTIONS = [...NAV_GROUPS]
  .sort((a, b) => (a.id === "interior-exterior" ? -1 : b.id === "interior-exterior" ? 1 : 0))
  .flatMap((group) => group.categories);

export const CategoryShowcase: React.FC = () => {
  return (
    <section id="categories" className="py-10 sm:py-14 bg-white dark:bg-carbon-900 border-b border-gray-200 dark:border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div data-reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6 sm:mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-carbon-900 dark:text-white tracking-tight">
              Top Collections
            </h2>
            <span aria-hidden="true" className="ha-accent mt-2 block h-1 w-12 rounded-full bg-red-600" />
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Shop by category — custom poshish, top covers, mats, LED lights &amp; more.
            </p>
          </div>
          <Link
            href="/shop"
            className="text-sm font-semibold text-red-brand hover:text-red-dark transition-colors"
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

              <span className="text-sm font-semibold text-carbon-900 dark:text-white group-hover:text-red-brand transition-colors text-center leading-snug px-1 w-full">
                {collection.name}
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400 -mt-1.5">
                {collection.count} {collection.count === 1 ? "product" : "products"}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
