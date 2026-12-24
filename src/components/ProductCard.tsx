"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Eye, ShoppingCart, Star } from "lucide-react";
import { Product, SEAT_COVER_QUALITIES } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { useVehicle } from "@/context/VehicleContext";
import { createSingleProductWhatsAppUrl } from "@/utils/whatsapp";
import { getProductSpecChips, needsSocketChoice } from "@/utils/productSpecs";
import { codLine } from "@/utils/delivery";
import { WhatsAppIcon } from "@/components/ui/icons";

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
  /** Kept for call-site compatibility; every card now has the one Night Showroom look. */
  variant?: "default" | "novsight";
  /** Kept for call-site compatibility. Ignored: the design system allows no
   *  "limited" / "on sale" claims (docs/design-system.md section 9). */
  limitedBadge?: boolean;
  /** Two-per-row phone grids (shop page): the compact card from spec 4.8
   *  (.ns-pcard--compact, below 768px). No effect from 768px up. */
  compact?: boolean;
}

const fmt = (n: number) => n.toLocaleString("en-PK");

/**
 * Product card (Night Showroom, spec 4.7 / 4.8): photo on a 4:3 plate,
 * number plate (+ discount only when a real old price exists), quick-view
 * eye, category, name, spec tags (LED), rating only with real reviews, price
 * block, COD line, Order (add to cart + open cart) and WhatsApp order.
 */
export const ProductCard: React.FC<ProductCardProps> = ({ product, onQuickView, compact = false }) => {
  const { addToCart, openCart } = useCart();
  const { selectedVehicle } = useVehicle();

  const firstOption = product.variants?.[0]?.options?.[0];
  const currentPrice = product.salePrice || product.price;
  const oldPrice = product.originalPrice && product.originalPrice > currentPrice ? product.originalPrice : 0;
  const discountPercent = oldPrice ? Math.round(((oldPrice - currentPrice) / oldPrice) * 100) : 0;
  // Poshish has two prices (hatchback / sedan); the size is chosen on the product page.
  const poshish = product.isSeatCover ? SEAT_COVER_QUALITIES.find((q) => q.productSlug === product.slug) : undefined;

  const handleDirectOrder = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1, firstOption, currentPrice);
    openCart();
  };

  const whatsappUrl = createSingleProductWhatsAppUrl(product, 1, firstOption, selectedVehicle);

  const isLed = product.category === "led-lights";
  const sockets = isLed
    ? (product.variants?.[0]?.options ?? [])
        .slice(0, 3)
        .map((o) => o.split(" ")[0].replace(/,/g, ""))
        .filter(Boolean)
        .join("/")
    : "";
  const tags = isLed ? [...(sockets ? [sockets] : []), ...getProductSpecChips(product)].slice(0, 3) : [];

  const href = `/product/${product.slug}`;
  const sizes = compact
    ? "(max-width: 767px) 50vw, (max-width: 1279px) 33vw, 25vw"
    : "(max-width: 479px) 62vw, (max-width: 1023px) 264px, 20vw";

  return (
    <article className={`ns-pcard${compact ? " ns-pcard--compact" : ""}`}>
      <Link className="ns-plate" href={href} tabIndex={-1} aria-hidden="true">
        <Image src={product.images[0]} alt={product.name} fill sizes={sizes} />
        {product.images[1] && <Image className="ns-plate__alt" src={product.images[1]} alt="" fill sizes={sizes} />}
      </Link>

      {(typeof product.productNumber === "number" || discountPercent > 0) && (
        <div className="ns-pcard__badges">
          {typeof product.productNumber === "number" && (
            <span className="ns-plate-no">#{String(product.productNumber).padStart(2, "0")}</span>
          )}
          {discountPercent > 0 && <span className="ns-off">-{discountPercent}%</span>}
        </div>
      )}

      {onQuickView && (
        <button
          className="ns-pcard__eye"
          type="button"
          onClick={() => onQuickView(product)}
          aria-label={`Quick view: ${product.name}`}
        >
          <span>
            <Eye className="ns-i" aria-hidden="true" />
          </span>
        </button>
      )}

      <div className="ns-pcard__body">
        <p className="ns-cat">{product.subcategory || product.category.replace(/-/g, " ")}</p>
        <h3 className="ns-pcard__name">
          <Link href={href}>{product.name}</Link>
        </h3>

        {tags.length > 0 && (
          <div className="ns-pcard__tags">
            {tags.map((t) => (
              <span key={t} className="ns-tag">
                {t}
              </span>
            ))}
          </div>
        )}

        {/* Rating only when the product has real reviews; never invented. */}
        {product.reviewCount > 0 && (
          <p className="ns-rating" aria-label={`Rated ${product.rating.toFixed(1)} out of 5 from ${product.reviewCount} reviews`}>
            <span className="ns-rating__stars" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className={i <= Math.round(product.rating) ? undefined : "is-off"} />
              ))}
            </span>
            <span aria-hidden="true">
              {product.rating.toFixed(1)} ({product.reviewCount})
            </span>
          </p>
        )}

        {poshish ? (
          <p className="ns-price ns-price--sizes">
            <span>
              <span className="ns-price__rs">Rs</span>
              <span className="ns-price__now">{fmt(poshish.hatchbackPrice)}</span> <small>hatchback</small>
            </span>
            <span>
              Rs {fmt(poshish.sedanPrice)} <small>sedan</small>
            </span>
          </p>
        ) : (
          <p className="ns-price">
            <span className="ns-price__rs">Rs</span>
            <span className="ns-price__now">{fmt(currentPrice)}</span>
            {oldPrice > 0 && <s className="ns-price__was">Rs {fmt(oldPrice)}</s>}
          </p>
        )}
        <p className="ns-cod">{codLine(poshish ? Math.min(poshish.hatchbackPrice, poshish.sedanPrice) : currentPrice)}</p>

        <div className="ns-actions">
          {poshish ? (
            <Link className="ns-btn ns-btn--primary ns-btn--sm" href={href} aria-label={`Choose car size for ${product.name}`}>
              <span className="ns-pcard__lbl">Choose size</span>
              <span className="ns-pcard__lbl ns-pcard__lbl--short" aria-hidden="true">
                Choose
              </span>
            </Link>
          ) : needsSocketChoice(product) ? (
            // A kit sold in several sockets is not added from the card: the cart and the
            // COD order would carry no socket. The customer picks one on the product page
            // (same rule as the hot deals). No icon, so the label fits the narrow phone card.
            <Link className="ns-btn ns-btn--primary ns-btn--sm" href={href} aria-label={`Choose socket for ${product.name}`}>
              <span className="ns-pcard__lbl">Choose socket</span>
              <span className="ns-pcard__lbl ns-pcard__lbl--short" aria-hidden="true">
                Choose
              </span>
            </Link>
          ) : (
            <button
              className="ns-btn ns-btn--primary ns-btn--sm"
              type="button"
              onClick={handleDirectOrder}
              aria-label={`Order ${product.name}`}
              title="Add to cart & checkout"
            >
              <ShoppingCart className="ns-i" aria-hidden="true" />
              Order
            </button>
          )}
          <a
            className="ns-btn ns-btn--wa ns-btn--sm ns-btn--sq"
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Order ${product.name} on WhatsApp`}
          >
            <WhatsAppIcon className="ns-i ns-i--f" />
          </a>
        </div>
      </div>
    </article>
  );
};
