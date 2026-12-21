"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { ACTIVE_PRODUCTS_DATA, Product } from "@/data/products";
import { ProductCard } from "./ProductCard";
import { ProductQuickViewModal } from "./ProductQuickViewModal";

/**
 * BEST SELLERS (Night Showroom well, 2026-12-07): hand-picked flagship
 * products as a card rail (scroll-snap; prev/next in the section header from
 * 1024px, where exactly 4 / 5 whole cards fit). Explicit slug list: the
 * products have no verified reviews yet, so ranking by review count would
 * hide the section. Quick view opens ProductQuickViewModal.
 */
const BEST_SELLER_SLUGS: readonly string[] = [
  "y6-h4-mini-projector-lens",
  "rego-racing-h4-led-headlights",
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
    window.addEventListener("resize", updateArrows);
    return () => window.removeEventListener("resize", updateArrows);
  }, []);

  const scrollByCard = (dir: 1 | -1) => {
    const el = scrollRef.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 16;
    const step = (card?.offsetWidth ?? 250) + gap;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * step, behavior: smooth ? "smooth" : "auto" });
  };

  // No products: hide the section (after all hooks).
  if (BEST_SELLERS.length === 0) return null;

  return (
    <section className="ns-well" id="best" aria-labelledby="bestTitle">
      <div className="ns-wrap">
        <header className="ns-sec-hd">
          <div>
            <p className="ns-eyebrow">
              <i className="ns-slashes" aria-hidden="true" />
              Order with Cash on Delivery
            </p>
            <h2 className="ns-h2" id="bestTitle">
              Best <em>Sellers</em>
            </h2>
            <i className="ns-drl" aria-hidden="true" />
          </div>
          <div className="ns-sec-hd__nav">
            <button type="button" aria-label="Scroll best sellers left" onClick={() => scrollByCard(-1)} disabled={atStart} className="disabled:opacity-40">
              <ChevronLeft className="ns-i" aria-hidden="true" />
            </button>
            <button type="button" aria-label="Scroll best sellers right" onClick={() => scrollByCard(1)} disabled={atEnd} className="disabled:opacity-40">
              <ChevronRight className="ns-i" aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="ns-cards" ref={scrollRef} onScroll={updateArrows}>
          {BEST_SELLERS.map((product) => (
            <ProductCard key={product.id} product={product} onQuickView={(p) => setQuickViewProduct(p)} />
          ))}
        </div>

        <div className="ns-well__foot">
          <Link className="ns-btn ns-btn--ink" href="/shop">
            View all products
            <ArrowRight className="ns-i" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {quickViewProduct && (
        <ProductQuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
      )}
    </section>
  );
};
