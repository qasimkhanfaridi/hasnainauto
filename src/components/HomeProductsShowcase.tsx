"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Flame } from "lucide-react";
import { ACTIVE_PRODUCTS_DATA, Product } from "@/data/products";
import { ProductCard } from "./ProductCard";
import { ProductQuickViewModal } from "./ProductQuickViewModal";

/**
 * BEST SELLERS — 5 hand-picked flagship LEDs from the new 26 products
 * (2026-11-16, sumair: new products, not old). Explicit slug list: the
 * products have no verified reviews yet, so ranking by review count would
 * hide the section. Carousel slider (scroll-snap + arrows + swipe): all
 * cards share one height in a single line, and the red "Limited — On Sale"
 * pill sits INSIDE the product image instead of sticking out above the card.
 */
const BEST_SELLER_SLUGS: readonly string[] = [
  "y6-h4-mini-projector-lens",
  "lenso-led-headlight-bulbs",
  "sh-pro-two-colour-led-headlight",
  "led-headlight-auto-intelligent-system-v150",
  "premium-auto-led-interior-light-kit",
];

const BEST_SELLERS: Product[] = BEST_SELLER_SLUGS.map((slug) =>
  ACTIVE_PRODUCTS_DATA.find((p) => p.slug === slug)
).filter((p): p is Product => Boolean(p));

export const HomeProductsShowcase: React.FC = () => {
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const updateArrows = () => {
    const el = scrollRef.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 4);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
  };

  useEffect(() => {
    updateArrows();
  }, []);

  const scrollByCard = (dir: 1 | -1) => {
    const el = scrollRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>(":scope > div");
    const step = (card?.offsetWidth ?? 300) + 24;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  // No products on the site right now (all removed 2026-11-16) — hide the
  // section. (After all hooks: an early return before them breaks the build.)
  if (BEST_SELLERS.length === 0) return null;

  return (
    <section id="led-catalog" className="py-12 sm:py-16 bg-white dark:bg-carbon-900 text-carbon-900 dark:text-white border-b border-gray-200 dark:border-white/10 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div data-reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600/10 border border-red-600/30 text-red-600 dark:text-red-400 text-[10px] font-black uppercase tracking-widest mb-2">
              <Flame className="w-3.5 h-3.5" />
              Limited Stock · On Sale Now · COD Pakistan
            </div>
            <h2 className="text-xl sm:text-3xl font-black text-carbon-900 dark:text-white uppercase tracking-tight">
              Best Sellers
            </h2>
            <span aria-hidden="true" className="ha-accent mt-2 block h-1 w-12 rounded-full bg-red-600" />
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-xl">
              Hand-picked flagship LEDs — our most-loved upgrades. Every one is on sale while stock lasts.
            </p>
          </div>

          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs font-black text-red-brand uppercase tracking-wider hover:text-red-dark group shrink-0"
          >
            <span>View All Products</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="relative">
          <div
            ref={scrollRef}
            onScroll={updateArrows}
            data-reveal-stagger
            className="flex items-stretch gap-5 sm:gap-6 overflow-x-auto snap-x snap-mandatory pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {BEST_SELLERS.map((product) => (
              <div key={product.id} className="snap-start shrink-0 w-[270px] sm:w-[300px] lg:w-[320px]">
                <ProductCard
                  product={product}
                  onQuickView={(p) => setQuickViewProduct(p)}
                  variant={product.category === "led-lights" ? "novsight" : "default"}
                  limitedBadge
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            aria-label="Previous best sellers"
            onClick={() => scrollByCard(-1)}
            disabled={atStart}
            className="hidden md:flex absolute left-2 top-1/2 -translate-y-1/2 z-20 h-11 w-11 items-center justify-center rounded-full bg-white text-gray-900 shadow-xl border border-gray-200 transition-all hover:bg-red-600 hover:text-white disabled:opacity-40 disabled:pointer-events-none"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            aria-label="Next best sellers"
            onClick={() => scrollByCard(1)}
            disabled={atEnd}
            className="hidden md:flex absolute right-2 top-1/2 -translate-y-1/2 z-20 h-11 w-11 items-center justify-center rounded-full bg-white text-gray-900 shadow-xl border border-gray-200 transition-all hover:bg-red-600 hover:text-white disabled:opacity-40 disabled:pointer-events-none"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div data-reveal className="mt-10 text-center">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-red-brand hover:bg-red-dark text-white font-black text-xs uppercase tracking-wider shadow-red-glow-sm transition-all min-h-[48px] active:scale-[0.97]"
          >
            <span>View All Products</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {quickViewProduct && (
        <ProductQuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
      )}
    </section>
  );
};
