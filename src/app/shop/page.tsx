"use client";

import React, { useState, useMemo, Suspense, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { Filter, Car, RotateCcw, X, ChevronDown } from "lucide-react";
import { Product, ACTIVE_PRODUCTS_DATA, COLLECTIONS_LIST, COLLECTION_PRODUCT_SLUGS } from "@/data/products";
import { productMatchesSocket } from "@/utils/productSpecs";
import { ProductCard } from "@/components/ProductCard";
import { ProductQuickViewModal } from "@/components/ProductQuickViewModal";
import { useVehicle } from "@/context/VehicleContext";
import { BUSINESS_CONFIG } from "@/config/business";
import { WhatsAppIcon } from "@/components/ui/icons";

// No "Highest Rated": products carry no rating (owner, 25 Dec 2026), so that order ranked nothing.
// An old link with ?sort=rating falls back to the default order.
type SortKey = "featured" | "price-asc" | "price-desc" | "name-asc" | "name-desc";

const SORT_OPTIONS: { id: SortKey; label: string }[] = [
  { id: "name-asc", label: "Alphabetically, A-Z" },
  { id: "name-desc", label: "Alphabetically, Z-A" },
  { id: "featured", label: "Featured & Best Sellers" },
  { id: "price-asc", label: "Price: Low to High" },
  { id: "price-desc", label: "Price: High to Low" },
];

const fmt = (n: number) => n.toLocaleString("en-PK");

/** "Low Beam" -> ["Low ", "Beam"]: the last word of an H1 goes in the red <em>. */
function splitLast(title: string): [string, string] {
  const i = title.trim().lastIndexOf(" ");
  return i < 0 ? ["", title] : [title.slice(0, i + 1), title.slice(i + 1)];
}

// Reads the URL query on the client and hands it up. Keeping useSearchParams in
// this tiny component (instead of in ShopContent) lets the product grid be part
// of the pre-rendered HTML, so search engines see the heading and product links.
function SearchParamsBridge({ onChange }: { onChange: (params: URLSearchParams) => void }) {
  const liveParams = useSearchParams();
  useEffect(() => {
    onChange(new URLSearchParams(liveParams.toString()));
  }, [liveParams, onChange]);
  return null;
}

function ShopContent() {
  // Empty on the server and first paint (= "All Products"); filled from the URL right after.
  const [searchParams, setSearchParams] = useState(() => new URLSearchParams());
  const router = useRouter();
  const pathname = usePathname();
  const searchParam = searchParams.get("search");
  const sortParam = searchParams.get("sort");
  const categoryParam = searchParams.get("category");
  const makeParam = searchParams.get("make");
  const modelParam = searchParams.get("model");
  const yearParam = searchParams.get("year");
  const compatibleParam = searchParams.get("compatible");
  const socketParam = searchParams.get("socket");

  const { selectedVehicle, setSelectedVehicle, clearVehicle, isCompatible } = useVehicle();

  const [sortBy, setSortBy] = useState<SortKey>("name-asc");
  const [priceMin, setPriceMin] = useState<string>("");
  const [priceMax, setPriceMax] = useState<string>("");
  const [availIn, setAvailIn] = useState(true);
  const [availOut, setAvailOut] = useState(false);
  const [onlyCompatible, setOnlyCompatible] = useState(false);
  // 2026-11-17 (sumair): filter sections stay CLOSED until the user opens them.
  const [availOpen, setAvailOpen] = useState(false);
  const [priceOpen, setPriceOpen] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  // Sync parameters from URL. /shop is "All Products" but ?category= is
  // honoured (homepage TOP COLLECTIONS tiles land here filtered); unknown/old
  // category ids fall back to all products. Vehicle fitment params from the
  // homepage finder are honoured too.
  useEffect(() => {
    if (sortParam && ["featured", "price-asc", "price-desc", "name-asc", "name-desc"].includes(sortParam)) {
      setSortBy(sortParam as SortKey);
    }
    if (compatibleParam === "true" || (makeParam && modelParam)) {
      setOnlyCompatible(true);
    }
    if (makeParam && modelParam) {
      setSelectedVehicle({
        make: makeParam,
        model: modelParam,
        year: yearParam ? parseInt(yearParam, 10) : undefined,
      });
    }
  }, [sortParam, compatibleParam, makeParam, modelParam, yearParam, setSelectedVehicle]);

  // Active collection from ?category= (the URL is the source of truth).
  const activeCategory = useMemo(
    () => COLLECTIONS_LIST.find((c) => c.id === categoryParam) ?? null,
    [categoryParam]
  );
  const categoryProducts = useMemo(() => {
    if (!activeCategory) return ACTIVE_PRODUCTS_DATA;
    const slugs = COLLECTION_PRODUCT_SLUGS[activeCategory.id] ?? [];
    return ACTIVE_PRODUCTS_DATA.filter((p) => slugs.includes(p.slug));
  }, [activeCategory]);

  // Remove some params, keeping search/sort/fitment params intact.
  const clearParams = (...keys: string[]) => {
    const params = new URLSearchParams(searchParams.toString());
    keys.forEach((k) => params.delete(k));
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname);
  };
  const clearCategory = () => clearParams("category");
  const clearSocket = () => clearParams("socket");
  const clearSearch = () => clearParams("search");

  // Active socket from ?socket= (homepage socket chips). Base set = category ∩ socket.
  // A socket that no product is sold in is no filter at all. The home page had an H7 button
  // until 25 Dec 2026, so old /shop?socket=H7 links exist: they now show the full list, not an
  // empty page that says the showroom "may have it in stock".
  const activeSocket = useMemo(() => {
    if (!socketParam) return null;
    const socket = socketParam.toUpperCase();
    return ACTIVE_PRODUCTS_DATA.some((p) => productMatchesSocket(p, socket)) ? socket : null;
  }, [socketParam]);
  const baseProducts = useMemo(() => {
    if (!activeSocket) return categoryProducts;
    return categoryProducts.filter((p) => productMatchesSocket(p, activeSocket));
  }, [categoryProducts, activeSocket]);

  const inStockCount = useMemo(() => baseProducts.filter((p) => p.inStock).length, [baseProducts]);
  const outOfStockCount = baseProducts.length - inStockCount;
  const maxPrice = useMemo(
    () => (baseProducts.length === 0 ? 0 : Math.max(...baseProducts.map((p) => p.salePrice || p.price))),
    [baseProducts]
  );

  // Filtered and sorted products
  const filteredProducts = useMemo(() => {
    return baseProducts.filter((product) => {
      const price = product.salePrice || product.price;
      if (priceMin !== "" && price < Number(priceMin)) return false;
      if (priceMax !== "" && price > Number(priceMax)) return false;
      if (!((product.inStock && availIn) || (!product.inStock && availOut))) return false;
      if (onlyCompatible && selectedVehicle && !isCompatible(product)) return false;
      if (searchParam) {
        const q = searchParam.toLowerCase().trim();
        const tokenRegex = q.length <= 3 ? new RegExp(`\\b${q}\\b`, "i") : null;
        const corpus = `${product.name} ${product.category} ${product.subcategory || ""} ${product.description} ${product.shortDescription}`;
        if (tokenRegex ? !tokenRegex.test(corpus) : !corpus.toLowerCase().includes(q)) return false;
      }
      return true;
    }).sort((a, b) => {
      const priceA = a.salePrice || a.price;
      const priceB = b.salePrice || b.price;
      if (sortBy === "price-asc") return priceA - priceB;
      if (sortBy === "price-desc") return priceB - priceA;
      if (sortBy === "name-asc") return a.name.localeCompare(b.name);
      if (sortBy === "name-desc") return b.name.localeCompare(a.name);
      // Default: featured first
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return 0;
    });
  }, [baseProducts, priceMin, priceMax, availIn, availOut, onlyCompatible, selectedVehicle, sortBy, isCompatible, searchParam]);

  const priceActive = priceMin !== "" || priceMax !== "";
  const availActive = !availIn || availOut;
  const fitActive = onlyCompatible && !!selectedVehicle;
  const activeFiltersCount =
    (priceActive ? 1 : 0) + (availActive ? 1 : 0) + (fitActive ? 1 : 0) + (activeCategory ? 1 : 0) + (activeSocket ? 1 : 0);
  const hasAnyChip = activeFiltersCount > 0 || !!searchParam;

  const resetFilters = () => {
    setPriceMin("");
    setPriceMax("");
    setAvailIn(true);
    setAvailOut(false);
    setOnlyCompatible(false);
    const keys = [activeCategory && "category", activeSocket && "socket", searchParam && "search"].filter(Boolean) as string[];
    if (keys.length) clearParams(...keys);
  };

  // Sticky bar: add the bottom hairline once it is stuck.
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const top = () => (window.matchMedia("(min-width: 1024px)").matches ? 116 : 56);
    const obs = new IntersectionObserver(
      ([entry]) => setStuck(!entry.isIntersecting && entry.boundingClientRect.top < top() + 1),
      { rootMargin: `-${top()}px 0px 0px 0px` }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Phone filter sheet: focus, Esc, scroll lock.
  const sheetCloseRef = useRef<HTMLButtonElement>(null);
  const filterBtnRef = useRef<HTMLButtonElement>(null);
  const closeSheet = useCallback(() => {
    setMobileFilterOpen(false);
    filterBtnRef.current?.focus();
  }, []);
  useEffect(() => {
    if (!mobileFilterOpen) return;
    const root = document.documentElement;
    root.classList.add("ns-lock");
    sheetCloseRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSheet();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      root.classList.remove("ns-lock");
      document.removeEventListener("keydown", onKey);
    };
  }, [mobileFilterOpen, closeSheet]);

  const title = activeCategory ? activeCategory.name : searchParam ? "Search Results" : "All Products";
  const [titleHead, titleLast] = splitLast(title);
  const askUrl = `https://wa.me/${BUSINESS_CONFIG.whatsappRaw}?text=${encodeURIComponent(
    "Assalam-o-Alaikum Hasnain Auto, I am looking for an accessory for my car."
  )}`;

  // Availability + price groups: one markup for the sidebar and the phone sheet.
  const filterGroups = (idp: string) => (
    <>
      <div className="ns-fgrp">
        <button
          type="button"
          className="ns-fgrp__hd"
          aria-expanded={availOpen}
          aria-controls={`${idp}-avail`}
          onClick={() => setAvailOpen(!availOpen)}
        >
          Availability
          <ChevronDown className="ns-i" aria-hidden="true" />
        </button>
        {availOpen && (
          <div className="ns-fgrp__body" id={`${idp}-avail`}>
            <label className="ns-check">
              <input type="checkbox" checked={availIn} onChange={(e) => setAvailIn(e.target.checked)} />
              <span>
                In stock <small>({inStockCount})</small>
              </span>
            </label>
            <label className="ns-check">
              <input type="checkbox" checked={availOut} onChange={(e) => setAvailOut(e.target.checked)} />
              <span>
                Out of stock <small>({outOfStockCount})</small>
              </span>
            </label>
          </div>
        )}
      </div>
      <div className="ns-fgrp">
        <button
          type="button"
          className="ns-fgrp__hd"
          aria-expanded={priceOpen}
          aria-controls={`${idp}-price`}
          onClick={() => setPriceOpen(!priceOpen)}
        >
          Price
          <ChevronDown className="ns-i" aria-hidden="true" />
        </button>
        {priceOpen && (
          <div className="ns-fgrp__body" id={`${idp}-price`}>
            <p className="ns-fnote">The highest price is Rs {fmt(maxPrice)}.</p>
            <div className="ns-prange">
              <input
                className="ns-input"
                type="number"
                inputMode="numeric"
                min={0}
                value={priceMin}
                onChange={(e) => setPriceMin(e.target.value)}
                placeholder="From Rs"
                aria-label="Minimum price"
              />
              <input
                className="ns-input"
                type="number"
                inputMode="numeric"
                min={0}
                value={priceMax}
                onChange={(e) => setPriceMax(e.target.value)}
                placeholder="To Rs"
                aria-label="Maximum price"
              />
            </div>
          </div>
        )}
      </div>
    </>
  );

  return (
    <div className="ns-page">
      <Suspense fallback={null}>
        <SearchParamsBridge onChange={setSearchParams} />
      </Suspense>

      <header className="ns-pagehd">
        <div className="ns-wrap">
          <nav aria-label="Breadcrumb">
            <ol className="ns-crumbs">
              <li><Link href="/">Home</Link></li>
              <li aria-hidden="true">/</li>
              {activeCategory ? (
                <>
                  <li><Link href="/shop">Shop</Link></li>
                  <li aria-hidden="true">/</li>
                  <li><span aria-current="page">{activeCategory.name}</span></li>
                </>
              ) : (
                <li><span aria-current="page">Shop</span></li>
              )}
            </ol>
          </nav>
          <h1 className="ns-h1">
            {titleHead}
            <em>{titleLast}</em>
          </h1>
          <i className="ns-drl" aria-hidden="true" />
          <p className="ns-pagehd__meta" aria-live="polite">
            <b>{filteredProducts.length}</b> {filteredProducts.length === 1 ? "product" : "products"}
            {searchParam ? <> for &ldquo;{searchParam}&rdquo;</> : null}
          </p>
        </div>
      </header>

      <section className="ns-well" aria-label="Products">
        <div className="ns-wrap">
          {/* Saved vehicle (only when one is selected) */}
          {selectedVehicle && (
            <div className="ns-panel ns-vbar">
              <Car className="ns-i" aria-hidden="true" />
              <div className="ns-vbar__txt">
                <small>Vehicle fitment</small>
                <b>
                  {selectedVehicle.make} {selectedVehicle.model} {selectedVehicle.year || ""}
                </b>
              </div>
              <label className="ns-check">
                <input type="checkbox" checked={onlyCompatible} onChange={(e) => setOnlyCompatible(e.target.checked)} />
                <span>Fits my car only</span>
              </label>
              <button type="button" className="ns-btn ns-btn--chrome ns-btn--sm" onClick={clearVehicle}>
                <RotateCcw className="ns-i" aria-hidden="true" />
                Reset car
              </button>
            </div>
          )}

          <div ref={sentinelRef} className="ns-shopbar__sentinel" aria-hidden="true" />
          <div className={`ns-shopbar${stuck ? " is-stuck" : ""}`}>
            <button
              ref={filterBtnRef}
              type="button"
              className="ns-btn ns-btn--ghost ns-btn--sm lg:hidden"
              onClick={() => setMobileFilterOpen(true)}
              aria-haspopup="dialog"
            >
              <Filter className="ns-i" aria-hidden="true" />
              Filter ({activeFiltersCount})
            </button>
            <p className="ns-shopbar__count hidden lg:block">
              Showing <b>{filteredProducts.length}</b> of {baseProducts.length}
            </p>
            <div className="ns-shopbar__sort">
              <label htmlFor="shop-sort" className="ns-label hidden sm:block">
                Sort
              </label>
              <select
                id="shop-sort"
                className="ns-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                aria-label="Sort products by"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Active filter chips + Clear all */}
          {hasAnyChip && (
            <div className="ns-fchips">
              {activeCategory && (
                <button type="button" className="ns-fchips__x" onClick={clearCategory} aria-label={`Clear ${activeCategory.name} filter`}>
                  <span className="ns-fchip is-on">
                    {activeCategory.name}
                    <X className="ns-i" aria-hidden="true" />
                  </span>
                </button>
              )}
              {activeSocket && (
                <button type="button" className="ns-fchips__x" onClick={clearSocket} aria-label={`Clear ${activeSocket} socket filter`}>
                  <span className="ns-fchip is-on">
                    Socket {activeSocket}
                    <X className="ns-i" aria-hidden="true" />
                  </span>
                </button>
              )}
              {searchParam && (
                <button type="button" className="ns-fchips__x" onClick={clearSearch} aria-label={`Clear search "${searchParam}"`}>
                  <span className="ns-fchip is-on">
                    &ldquo;{searchParam}&rdquo;
                    <X className="ns-i" aria-hidden="true" />
                  </span>
                </button>
              )}
              {availActive && (
                <button
                  type="button"
                  className="ns-fchips__x"
                  onClick={() => {
                    setAvailIn(true);
                    setAvailOut(false);
                  }}
                  aria-label="Clear availability filter"
                >
                  <span className="ns-fchip is-on">
                    {availIn && availOut ? "Any availability" : availOut ? "Out of stock" : "Availability: none"}
                    <X className="ns-i" aria-hidden="true" />
                  </span>
                </button>
              )}
              {priceActive && (
                <button
                  type="button"
                  className="ns-fchips__x"
                  onClick={() => {
                    setPriceMin("");
                    setPriceMax("");
                  }}
                  aria-label="Clear price filter"
                >
                  <span className="ns-fchip is-on">
                    Rs {priceMin !== "" ? fmt(Number(priceMin)) : "0"} to {priceMax !== "" ? fmt(Number(priceMax)) : "any"}
                    <X className="ns-i" aria-hidden="true" />
                  </span>
                </button>
              )}
              {fitActive && (
                <button type="button" className="ns-fchips__x" onClick={() => setOnlyCompatible(false)} aria-label="Show all products, not only ones that fit my car">
                  <span className="ns-fchip is-on">
                    Fits {selectedVehicle?.model}
                    <X className="ns-i" aria-hidden="true" />
                  </span>
                </button>
              )}
              <button type="button" className="ns-clear" onClick={resetFilters}>
                Clear all
              </button>
            </div>
          )}

          <div className="ns-shop">
            <aside className="ns-shop__side ns-card" aria-label="Filters">
              {filterGroups("side")}
            </aside>

            <div>
              {filteredProducts.length === 0 ? (
                <div className="ns-empty">
                  <b>No products found</b>
                  <p>Try changing the filters, or ask us on WhatsApp: our Saddar showroom may have it in stock.</p>
                  <div className="ns-empty__acts">
                    <button type="button" className="ns-btn ns-btn--ink" onClick={resetFilters}>
                      Clear filters
                    </button>
                    <a className="ns-btn ns-btn--wa" href={askUrl} target="_blank" rel="noopener noreferrer">
                      <WhatsAppIcon className="ns-i ns-i--f" />
                      Ask on WhatsApp
                    </a>
                  </div>
                </div>
              ) : (
                <div data-reveal-each className="ns-grid ns-grid--4">
                  {filteredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} onQuickView={(p) => setQuickViewProduct(p)} compact />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Phone filter bottom sheet */}
      {mobileFilterOpen && (
        <div className="ns-fsheet-wrap">
          <div className="ns-backdrop" onClick={closeSheet} aria-hidden="true" />
          <div className="ns-fsheet ns-sheet" role="dialog" aria-modal="true" aria-labelledby="fsheet-title">
            <div className="ns-sheet__hd">
              <span id="fsheet-title">Filter</span>
              <button ref={sheetCloseRef} type="button" className="ns-icon-btn" onClick={closeSheet} aria-label="Close filters">
                <X className="ns-i" aria-hidden="true" />
              </button>
            </div>
            <div className="ns-sheet__body">{filterGroups("sheet")}</div>
            <div className="ns-sheet__ft">
              <button type="button" className="ns-btn ns-btn--chrome" onClick={resetFilters}>
                Clear all
              </button>
              <button type="button" className="ns-btn ns-btn--primary" onClick={closeSheet}>
                Show {filteredProducts.length} {filteredProducts.length === 1 ? "result" : "results"}
              </button>
            </div>
          </div>
        </div>
      )}

      <ProductQuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
}

export default function ShopPage() {
  return <ShopContent />;
}
