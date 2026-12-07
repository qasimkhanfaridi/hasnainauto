"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, X, ChevronRight, Car, CheckCircle2, ArrowRight } from "lucide-react";
import { ACTIVE_PRODUCTS_DATA, Product, poshishGradeFor } from "@/data/products";
import { BUSINESS_CONFIG } from "@/config/business";
import { useVehicle } from "@/context/VehicleContext";
import { createSingleProductWhatsAppUrl } from "@/utils/whatsapp";
import { VEHICLE_DATABASE } from "@/data/vehicles";
import { WhatsAppIcon } from "@/components/ui/icons";


interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const { selectedVehicle } = useVehicle();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery("");
    }
  }, [isOpen]);

  // Handle ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // (A "/" handler here used to call preventDefault on every page, which blocked typing "/"
      // in all inputs, e.g. "House 12/3" in delivery addresses. Removed 2026-12-08.)
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Multi-token natural language search algorithm
  const tokens = query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter((t) => t.length > 0);

  // Detect vehicle mention in tokens
  const detectedVehicle = tokens.length > 0 ? VEHICLE_DATABASE.find((v) => {
    const makeMatch = tokens.includes(v.name.toLowerCase()) || tokens.includes(v.slug);
    const modelMatch = v.models.some((m) => tokens.includes(m.name.toLowerCase()));
    return makeMatch || modelMatch;
  }) : null;

  const filteredProducts: { product: Product; score: number }[] = [];

  if (tokens.length > 0) {
    ACTIVE_PRODUCTS_DATA.forEach((p) => {
      // Build searchable corpus for this product
      const corpusParts: string[] = [
        p.name.toLowerCase(),
        p.shortDescription.toLowerCase(),
        p.description.toLowerCase(),
        p.category.toLowerCase(),
        (p.subcategory || "").toLowerCase(),
        (p.brand || "").toLowerCase(),
        p.features.join(" ").toLowerCase(),
        Object.entries(p.specifications || {})
          .map(([k, v]) => `${k} ${v}`)
          .join(" ")
          .toLowerCase(),
        (p.vehicleCompatibility.note || "").toLowerCase(),
      ];

      if (p.vehicleCompatibility.makes) {
        corpusParts.push(...p.vehicleCompatibility.makes.map((m) => m.toLowerCase()));
      }
      if (p.vehicleCompatibility.models) {
        corpusParts.push(...p.vehicleCompatibility.models.map((m) => m.toLowerCase()));
      }

      const fullCorpus = corpusParts.join(" ");

      let matchCount = 0;
      let score = 0;

      for (const token of tokens) {
        let tokenMatched = false;
        // Escape regex characters: a query like "h4(" or "+" used to throw and crash the page.
        const safeToken = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const tokenRegex = token.length <= 3 ? new RegExp(`\\b${safeToken}\\b`, "i") : null;

        // Direct token hit in corpus (word boundary for short words like led, h4, etc.)
        if (tokenRegex ? tokenRegex.test(fullCorpus) : fullCorpus.includes(token)) {
          tokenMatched = true;
          score += 10;
        }

        // Title hit gets extra boost
        if (tokenRegex ? tokenRegex.test(p.name) : p.name.toLowerCase().includes(token)) {
          score += 25;
        }

        // Category hit boost
        if (tokenRegex ? tokenRegex.test(p.category) : p.category.toLowerCase().includes(token)) {
          score += 15;
        }

        // If product is universal, it matches car tokens like corolla, civic, alto, etc.
        if (!tokenMatched && p.vehicleCompatibility.universal) {
          const isCarWord = VEHICLE_DATABASE.some(
            (v) =>
              v.name.toLowerCase() === token ||
              v.slug === token ||
              v.models.some((m) => m.name.toLowerCase() === token)
          );
          if (isCarWord) {
            tokenMatched = true;
            score += 8;
          }
        }

        if (tokenMatched) {
          matchCount++;
        }
      }

      // Require at least partial match or all tokens for multi-token queries
      if (matchCount > 0) {
        // Boost if all tokens matched
        if (matchCount === tokens.length) {
          score += 50;
        }
        filteredProducts.push({ product: p, score });
      }
    });

    // Sort by descending relevance score
    filteredProducts.sort((a, b) => b.score - a.score);
  }

  // 2026-11-17 (sumair): only products we actually carry — the old list had seat covers, floor mats, 7D mats, key covers and mounts we removed on 2026-11-16.
  const popularSearches = [
    "REGO Racing H4 LED",
    "Y6 H4 Mini Projector",
    "Mother 6 Copper LED",
    "KTM Ai LED Headlight",
    "LENSO LED Headlight",
    "SH Pro LED Headlight",
    "T10 LED Bulbs",
    "LED Off-Road Light Bar",
    "Interior LED Light Kit",
    "Festoon LED Bulbs",
  ];

  return (
    <div className="ns-mwrap ns-mwrap--top">
      <div className="ns-backdrop" onClick={onClose} aria-hidden="true" />
      <div className="ns-modal max-w-2xl" role="dialog" aria-modal="true" aria-label="Search products">
        {/* Search field on the dark shell */}
        <div className="ns-search-bar">
          <Search className="ns-i" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            className="ns-input"
            placeholder="Search e.g. 'REGO Racing H4 LED' or 'T10 LED Bulbs'"
            aria-label="Search products"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button type="button" className="ns-icon-btn" onClick={() => setQuery("")} aria-label="Clear search">
              <X className="ns-i" aria-hidden="true" />
            </button>
          )}
          <button type="button" className="ns-icon-btn" onClick={onClose} aria-label="Close search">
            <X className="ns-i" aria-hidden="true" />
          </button>
        </div>

        {/* Results / suggestions in the bright well */}
        <div className="ns-sheet__body ns-search-body max-h-[65vh]">
          {!query ? (
            <div className="grid gap-4">
              <Link href="/shop-by-car" onClick={onClose} className="ns-card ns-search-hit">
                <span className="ns-search-hit__img grid place-items-center">
                  <Car className="ns-i" aria-hidden="true" />
                </span>
                <span className="ns-search-hit__txt">
                  <b>Shop by your car model</b>
                  <small>Corolla, Civic, Alto, Sportage, Yaris &amp; more</small>
                </span>
                <ArrowRight className="ns-i" aria-hidden="true" />
              </Link>

              <div>
                <p className="ns-label mb-1">Popular searches</p>
                <div className="flex flex-wrap gap-x-2">
                  {popularSearches.map((term) => (
                    <button key={term} type="button" className="flex min-h-[44px] items-center" onClick={() => setQuery(term)}>
                      <span className="ns-fchip">{term}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="ns-empty">
              <b>No products found</b>
              <p>
                Nothing in the catalogue matches &quot;{query}&quot;. Ask our {BUSINESS_CONFIG.address.area} showroom on WhatsApp.
              </p>
              <a
                href={`https://wa.me/${BUSINESS_CONFIG.whatsappRaw}?text=${encodeURIComponent(
                  `Assalam-o-Alaikum Hasnain Auto, do you have ${query} available for my car?`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="ns-btn ns-btn--wa"
              >
                <WhatsAppIcon className="ns-i ns-i--f" />
                Ask on WhatsApp
              </a>
            </div>
          ) : (
            <div className="grid gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="ns-label">Matching products ({filteredProducts.length})</p>
                {detectedVehicle && (
                  <p className="ns-fnote flex items-center gap-1">
                    <CheckCircle2 className="ns-i" aria-hidden="true" />
                    Fits {detectedVehicle.name} models
                  </p>
                )}
              </div>
              {filteredProducts.map(({ product: p }) => {
                const whatsappUrl = createSingleProductWhatsAppUrl(p, 1, undefined, selectedVehicle);
                return (
                  <div key={p.id} className="ns-card ns-search-hit">
                    <Link href={`/product/${p.slug}`} onClick={onClose} className="flex min-w-0 flex-1 items-center gap-3">
                      <span className="ns-search-hit__img">
                        <Image src={p.images[0]} alt="" fill sizes="56px" />
                      </span>
                      <span className="ns-search-hit__txt">
                        <b>{p.name}</b>
                        <small>
                          <span>{p.subcategory || p.category}</span>
                          <em>
                            {p.isSeatCover && poshishGradeFor(p.slug)
                              ? `Rs ${poshishGradeFor(p.slug)!.hatchbackPrice.toLocaleString("en-PK")} hatchback · Rs ${poshishGradeFor(p.slug)!.sedanPrice.toLocaleString("en-PK")} sedan`
                              : `Rs ${(p.salePrice || p.price).toLocaleString("en-PK")}`}
                          </em>
                        </small>
                      </span>
                    </Link>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ns-btn ns-btn--wa ns-btn--sm ns-btn--sq"
                      aria-label={`Order ${p.name} on WhatsApp`}
                    >
                      <WhatsAppIcon className="ns-i ns-i--f" />
                    </a>
                    <Link
                      href={`/product/${p.slug}`}
                      onClick={onClose}
                      className="ns-btn ns-btn--ghost ns-btn--sm ns-btn--sq"
                      aria-label={`View ${p.name}`}
                    >
                      <ChevronRight className="ns-i" aria-hidden="true" />
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
