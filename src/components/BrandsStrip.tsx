import React from "react";
import { ACTIVE_PRODUCTS_DATA } from "@/data/products";

/**
 * BRANDS WE STOCK strip (Night Showroom, 2026-12-07): a chrome-type marquee
 * of the brands on live products (src/data/products.ts `brand`), in the
 * mockup's order. Our own label ("Hasnain Auto") is left out, and "REGO" is
 * the same maker as "REGO Racing". Static and wrapped under reduced motion.
 */
const ORDER = ["REGO Racing", "MOTHER", "LENSO", "KTM", "B PRO", "SH Pro", "Y6", "TXR", "Aura"];
const SKIP = new Set(["Hasnain Auto", "REGO"]);

const live = ACTIVE_PRODUCTS_DATA.map((p) => p.brand)
  .filter((b): b is string => Boolean(b) && !SKIP.has(b as string))
  .filter((b, i, all) => all.indexOf(b) === i);
const BRANDS = [...ORDER.filter((b) => live.includes(b)), ...live.filter((b) => !ORDER.includes(b))];

export const BrandsStrip: React.FC = () => {
  if (BRANDS.length === 0) return null;
  const track = (hidden: boolean) => (
    <div className="ns-marq__track" aria-hidden={hidden || undefined}>
      {BRANDS.map((b) => (
        <span key={b} className="ns-chrome">
          {b}
        </span>
      ))}
    </div>
  );
  return (
    <section className="ns-brands" aria-label="Brands we stock">
      <p className="ns-eyebrow">
        <i className="ns-slashes" aria-hidden="true" />
        Brands we stock
      </p>
      <div className="ns-marq">
        {track(false)}
        {track(true)}
      </div>
    </section>
  );
};
