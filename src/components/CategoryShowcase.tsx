import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

import { NAV_CATEGORIES, NAV_GROUPS } from "@/config/navigation";
import { collectionProducts } from "@/data/products";

/**
 * TOP COLLECTIONS (Night Showroom well, 2026-12-07): every shop category as
 * a photo tile, in the two menu groups. The list, photos and live product
 * counts come from src/config/navigation.ts (one list shared with the header
 * menu and footer; counts are computed from the catalogue, never invented).
 * Categories with no products are left out there, so no tile links to an
 * empty page. Custom Poshish is the feature tile; its "from" price is the
 * lowest live poshish price.
 */
const FEATURE_ID = "seat-covers";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const poshishFrom = (() => {
  const prices = collectionProducts(FEATURE_ID).map((p) => p.salePrice || p.price);
  return prices.length ? Math.min(...prices) : 0;
})();

export const CategoryShowcase: React.FC = () => {
  if (NAV_CATEGORIES.length === 0) return null;

  return (
    <section className="ns-well ns-well--collections" id="collections" aria-labelledby="collTitle">
      <div className="ns-wrap">
        <header className="ns-sec-hd">
          <div>
            <p className="ns-eyebrow">
              <i className="ns-slashes" aria-hidden="true" />
              {plural(NAV_CATEGORIES.length, "category", "categories")}
            </p>
            <h2 className="ns-h2" id="collTitle">
              Top <em>Collections</em>
            </h2>
            <i className="ns-drl" aria-hidden="true" />
          </div>
          <Link className="ns-more" href="/shop">
            All products <ArrowRight className="ns-i" aria-hidden="true" />
          </Link>
        </header>

        <div className="ns-colls">
          {NAV_GROUPS.map((group) => (
            <div key={group.id}>
              <h3 className="ns-grp-hd">
                {group.name}
                <small>{plural(group.categories.length, "category", "categories")}</small>
              </h3>
              <ul className="ns-tiles">
                {group.categories.map((c) => {
                  const feat = c.id === FEATURE_ID;
                  return (
                    <li key={c.id} className={feat ? "contents" : undefined}>
                      <Link className={`ns-tile${feat ? " ns-tile--feat" : ""}`} href={c.href}>
                        <span className="ns-plate">
                          <Image
                            src={c.image}
                            alt=""
                            fill
                            sizes={feat ? "(min-width: 1100px) 190px, (min-width: 768px) 24vw, 46vw" : "(min-width: 1100px) 116px, (min-width: 768px) 22vw, 45vw"}
                          />
                        </span>
                        <span className="ns-tile__txt">
                          <b>{c.name}</b>
                          <small>{plural(c.count, "product", "products")}</small>
                          {feat && poshishFrom > 0 && (
                            <em>Hand-stitched · from Rs {poshishFrom.toLocaleString("en-PK")}</em>
                          )}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
