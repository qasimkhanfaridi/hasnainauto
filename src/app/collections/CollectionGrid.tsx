"use client";

import React, { useState } from "react";
import { ACTIVE_PRODUCTS_DATA, type Product } from "@/data/products";
import { ProductCard } from "@/components/ProductCard";
import { ProductQuickViewModal } from "@/components/ProductQuickViewModal";

/**
 * Product grid of a collection page: the same compact cards and quick view as /shop/.
 * The page (a server component) passes only the product slugs, so the products are not
 * sent twice; the cards are still in the pre-rendered HTML.
 */
export function CollectionGrid({ slugs }: { slugs: string[] }) {
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const products = slugs
    .map((slug) => ACTIVE_PRODUCTS_DATA.find((p) => p.slug === slug))
    .filter((p): p is Product => Boolean(p));

  return (
    <>
      <div data-reveal-each className="ns-grid ns-grid--4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} onQuickView={setQuickViewProduct} compact />
        ))}
      </div>
      <ProductQuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </>
  );
}
