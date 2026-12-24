"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, Star, ShoppingBag, ChevronRight, ChevronLeft, ArrowRight } from "lucide-react";
import { Product, poshishGradeFor } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { useVehicle } from "@/context/VehicleContext";
import { createSingleProductWhatsAppUrl } from "@/utils/whatsapp";
import { WhatsAppIcon } from "@/components/ui/icons";
import { inertOutside, lockScroll, trapTab } from "@/utils/dialog";
import { needsSocketChoice } from "@/utils/productSpecs";
import { codLine } from "@/utils/delivery";

interface ProductQuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

const fmt = (n: number) => n.toLocaleString("en-PK");

/**
 * Quick view (Night Showroom, spec 6 "Shared states"): dark modal shell with
 * the product well inside: gallery on a light plate, then the same buy
 * column as the product page (price, option chips, Add to cart, WhatsApp).
 * Closes with Esc, the close button or a tap on the backdrop.
 */
export const ProductQuickViewModal: React.FC<ProductQuickViewModalProps> = ({ product, onClose }) => {
  if (!product) return null;
  // Keyed by product, so the photo and option reset for every product.
  return <QuickView key={product.id} product={product} onClose={onClose} />;
};

const QuickView: React.FC<{ product: Product; onClose: () => void }> = ({ product, onClose }) => {
  const { addToCart, openCart } = useCart();
  const { selectedVehicle } = useVehicle();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<string>(product.variants?.[0]?.options?.[0] || "");
  const closeRef = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  // Parents pass onClose as a new inline arrow on every render; reading it from
  // a ref keeps the effect below to one run per open (no refocus on re-render).
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Dialog behaviour: scroll lock (all widths), rest of the page inert, focus
  // to the close button, Escape closes, focus back to the opener on close.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const releaseScroll = lockScroll();
    const releaseInert = inertOutside(rootRef.current);
    closeRef.current?.focus();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      releaseScroll();
      releaseInert();
      if (opener && opener !== document.body && document.contains(opener)) opener.focus();
    };
  }, []);

  const currentPrice = product.salePrice || product.price;
  const oldPrice = product.originalPrice && product.originalPrice > currentPrice ? product.originalPrice : 0;
  const discountPercent = oldPrice ? Math.round(((oldPrice - currentPrice) / oldPrice) * 100) : 0;
  const whatsappUrl = createSingleProductWhatsAppUrl(product, 1, selectedVariant, selectedVehicle);
  // Poshish: two prices (hatchback / sedan); the size is chosen on the product page.
  const poshish = product.isSeatCover ? poshishGradeFor(product.slug) : undefined;

  const handleAddToCart = () => {
    addToCart(product, 1, selectedVariant, currentPrice);
    onClose();
    openCart();
  };

  const imageCount = product.images.length;
  const goPrevImage = () => setSelectedImageIndex((i) => (i - 1 + imageCount) % imageCount);
  const goNextImage = () => setSelectedImageIndex((i) => (i + 1) % imageCount);
  const catLabel = product.subcategory || product.category.replace(/-/g, " ");

  return (
    <div ref={rootRef} className="ns-mwrap">
      <div className="ns-backdrop" onClick={onClose} aria-hidden="true" />
      <div
        ref={dialogRef}
        className="ns-modal max-w-4xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="qv-title"
        onKeyDown={(e) => trapTab(e, dialogRef.current)}
      >
        <div className="ns-sheet__hd">
          <span>Quick view</span>
          <button ref={closeRef} type="button" className="ns-icon-btn" onClick={onClose} aria-label="Close quick view">
            <X className="ns-i" aria-hidden="true" />
          </button>
        </div>

        <div className="ns-sheet__body">
          <div className="ns-qv">
            {/* Gallery */}
            <div className="min-w-0">
              <div className="ns-qv__main">
                <Image
                  key={selectedImageIndex}
                  src={product.images[selectedImageIndex] || product.images[0]}
                  alt={product.name}
                  fill
                  sizes="(max-width: 767px) 100vw, 440px"
                />
                {(typeof product.productNumber === "number" || discountPercent > 0) && (
                  <div className="ns-gal__badges">
                    {typeof product.productNumber === "number" && (
                      <span className="ns-plate-no">#{String(product.productNumber).padStart(2, "0")}</span>
                    )}
                    {discountPercent > 0 && <span className="ns-off">-{discountPercent}%</span>}
                  </div>
                )}
                {imageCount > 1 && (
                  <>
                    <button type="button" className="ns-gal__nav ns-gal__nav--prev" onClick={goPrevImage} aria-label="Previous photo">
                      <ChevronLeft className="ns-i" aria-hidden="true" />
                    </button>
                    <button type="button" className="ns-gal__nav ns-gal__nav--next" onClick={goNextImage} aria-label="Next photo">
                      <ChevronRight className="ns-i" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>
              {imageCount > 1 && (
                <div className="ns-thumbs">
                  {product.images.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      className={`ns-thumb${selectedImageIndex === i ? " is-on" : ""}`}
                      onClick={() => setSelectedImageIndex(i)}
                      aria-label={`Show photo ${i + 1}`}
                      aria-current={selectedImageIndex === i ? "true" : undefined}
                    >
                      <Image src={img} alt="" fill sizes="64px" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Buy column */}
            <div className="ns-pdp__buy">
              <div className="ns-pdp__head">
                <p className="ns-cat">
                  {product.brand || "Hasnain Auto"} · {catLabel}
                </p>
                <h2 className="ns-pdp__title" id="qv-title">
                  {product.name}
                </h2>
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
              </div>

              <div className="ns-pdp__price">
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
              </div>

              {product.variants && product.variants.length > 0 && (
                <div className="ns-pdp__opt">
                  <span className="ns-label" id="qv-variant">
                    {product.variants[0].name}
                  </span>
                  <div className="ns-pdp__chips" role="radiogroup" aria-labelledby="qv-variant">
                    {product.variants[0].options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        role="radio"
                        aria-checked={selectedVariant === opt}
                        className="ns-opt"
                        onClick={() => setSelectedVariant(opt)}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="ns-actions">
                {poshish ? (
                  <Link className="ns-btn ns-btn--primary" href={`/product/${product.slug}`} onClick={onClose}>
                    Choose car size
                  </Link>
                ) : needsSocketChoice(product) ? (
                  // Several sockets: chosen on the product page, so the order carries one.
                  <Link className="ns-btn ns-btn--primary" href={`/product/${product.slug}`} onClick={onClose}>
                    Choose socket
                  </Link>
                ) : (
                  <button type="button" className="ns-btn ns-btn--primary" onClick={handleAddToCart}>
                    <ShoppingBag className="ns-i" aria-hidden="true" />
                    Add to cart
                  </button>
                )}
                <a
                  className="ns-btn ns-btn--wa ns-btn--sq"
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Order ${product.name} on WhatsApp`}
                >
                  <WhatsAppIcon className="ns-i ns-i--f" />
                </a>
              </div>

              {product.features.length > 0 && (
                <div>
                  <h3 className="ns-label mb-2">Highlights</h3>
                  <div className="ns-desc">
                    <ul>
                      {product.features.map((feat, i) => (
                        <li key={i}>{feat}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              <Link className="ns-more" href={`/product/${product.slug}`} onClick={onClose}>
                Full product details <ArrowRight className="ns-i" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
