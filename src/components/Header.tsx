"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useSearchParams } from "next/navigation";
import { ArrowRight, Car, ChevronDown, LayoutGrid, Menu, Moon, Search, ShoppingCart, X } from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import { NAV_GROUPS, findNavCategory, type NavGroup } from "@/config/navigation";
import { ACTIVE_PRODUCTS_DATA, COLLECTION_PRODUCT_SLUGS, SEAT_COVER_QUALITIES } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { useVehicle } from "@/context/VehicleContext";
import { useTheme } from "@/context/ThemeContext";
import { BeamIcon, Slashes, WhatsAppIcon } from "@/components/ui/icons";

/*
 * Site header, Night Showroom (2026-12-07). Spec: docs/design-system.md
 * section 5; markup follows docs/mockup-night-showroom/index.ns.html.
 *
 * Renders, in order: announcement line, sticky header (main row + desktop
 * nav row + mega menu), phone category rail, phone menu drawer.
 * Categories come only from src/config/navigation.ts; contact facts only
 * from src/config/business.ts.
 */

interface HeaderProps {
  onOpenSearch?: () => void;
  onOpenQuickOrder?: () => void;
}

// ---- facts, all derived from business.ts / the catalogue ----
const WA_URL = `https://wa.me/${BUSINESS_CONFIG.whatsappRaw}`;
/** "+923125127096" -> "0312-5127096" */
const PHONE_LOCAL = `0${BUSINESS_CONFIG.phoneRaw.slice(3, 6)}-${BUSINESS_CONFIG.phoneRaw.slice(6)}`;
/** "Monday – Saturday: 10:30 AM – 10:00 PM" -> "10:30 AM – 10:00 PM" */
const hoursOnly = (s: string) => s.slice(s.indexOf(":") + 1).trim();
const HOURS_SHORT = `Mon–Sat ${hoursOnly(BUSINESS_CONFIG.openingHours.weekdays)} · Sun ${hoursOnly(
  BUSINESS_CONFIG.openingHours.sunday
)}`;
const ANN_FACTS = [
  "Cash on Delivery all over Pakistan",
  "1-Year Replacement Warranty on LED lights",
  `Free fitting at the ${BUSINESS_CONFIG.address.area} workshop`,
];
const ANN_PHONE = `WhatsApp / Call ${PHONE_LOCAL}`;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const catCount = (n: number) => `${n} ${n === 1 ? "category" : "categories"}`;
const groupLabel = (g: NavGroup) => (g.id === "lighting" ? "Lighting" : g.name);

// Custom Poshish feature card (mega menu): only shown while the category has products.
const POSHISH = findNavCategory("seat-covers");
const POSHISH_FROM = (() => {
  const slugs = COLLECTION_PRODUCT_SLUGS["seat-covers"] ?? [];
  const prices = ACTIVE_PRODUCTS_DATA.filter((p) => slugs.includes(p.slug)).map((p) => p.price);
  return prices.length ? Math.min(...prices) : 0;
})();

const MEGA_ID = "ns-mega";
const DRAWER_ID = "ns-drawer";
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';

/** Reads ?category= without forcing the whole header to client-render (Suspense boundary below). */
const CategoryWatcher: React.FC<{ onChange: (id: string | null) => void }> = ({ onChange }) => {
  const params = useSearchParams();
  const category = params?.get("category") ?? null;
  useEffect(() => onChange(category), [category, onChange]);
  return null;
};

/** Brand lockup: badge + chrome wordmark. */
const Brand: React.FC<{ label: string; priority?: boolean; onClick?: () => void }> = ({ label, priority, onClick }) => (
  <Link className="ns-brand" href="/" aria-label={label} onClick={onClick}>
    <Image
      className="ns-brand__badge"
      src="/images/hasnain-auto-logo-lockup.jpg"
      alt=""
      width={44}
      height={44}
      sizes="44px"
      priority={priority}
    />
    <span className="ns-brand__text">
      <span className="ns-brand__name ns-chrome">
        HASNAIN <b>AUTO</b>
      </span>
      <span className="ns-brand__sub">Decoration Accessories</span>
    </span>
  </Link>
);

export const Header: React.FC<HeaderProps> = ({ onOpenSearch }) => {
  const pathname = (usePathname() || "/").replace(/(.)\/$/, "$1"); // trailingSlash is on
  const { cartCount, openCart } = useCart();
  const { selectedVehicle } = useVehicle();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  const [category, setCategory] = useState<string | null>(null);
  const onCategory = useCallback((id: string | null) => setCategory(id), []);
  const currentCategory = pathname === "/shop" ? category : null;

  // ---------------- phone category rail: hide on scroll down, return on scroll up ----------------
  const [railHidden, setRailHidden] = useState(false);
  const railScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      if (y <= 360) setRailHidden(false);
      else if (y > lastY + 4) setRailHidden(true);
      else if (y < lastY - 4) setRailHidden(false);
      if (Math.abs(y - lastY) > 4 || y <= 360) lastY = y;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Mirror the rail state on <html> so sticky bars below it (the shop filter/sort
  // bar) can sit under the rail while it shows and move up to 56px once it hides.
  // The class marks "hidden" so the server HTML (rail visible) needs no JS.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("ns-rail-hidden", railHidden);
    return () => root.classList.remove("ns-rail-hidden");
  }, [railHidden]);

  // Scroll the current category chip into view inside the rail (horizontally only).
  useEffect(() => {
    const scroller = railScrollRef.current;
    if (!scroller || !currentCategory) return;
    const chip = scroller.querySelector<HTMLElement>(`[data-cat="${currentCategory}"]`);
    if (!chip) return;
    scroller.scrollLeft = chip.offsetLeft - (scroller.clientWidth - chip.offsetWidth) / 2;
  }, [currentCategory]);

  // ---------------- phone drawer ----------------
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef(false);

  const closeDrawer = useCallback((restoreFocus: boolean) => {
    restoreFocusRef.current = restoreFocus;
    setDrawerOpen(false);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const drawer = drawerRef.current;
    const burger = burgerRef.current;
    const root = document.documentElement;
    root.classList.add("ns-lock");

    // inert everything outside the drawer (and its scrim, which must stay clickable)
    const inerted: Element[] = [];
    let node: Element | null = drawer;
    while (node && node !== document.body) {
      const parent: Element | null = node.parentElement;
      if (!parent) break;
      for (const sibling of Array.from(parent.children)) {
        if (sibling === node || sibling === scrimRef.current) continue;
        if (sibling.hasAttribute("inert")) continue;
        sibling.setAttribute("inert", "");
        inerted.push(sibling);
      }
      node = parent;
    }

    drawerCloseRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeDrawer(true);
      }
    };
    document.addEventListener("keydown", onKey);

    // the drawer does not exist on desktop: close it if the window grows past 1024px
    const mq = window.matchMedia("(min-width: 1024px)");
    const onMq = () => mq.matches && closeDrawer(false);
    mq.addEventListener("change", onMq);

    return () => {
      root.classList.remove("ns-lock");
      inerted.forEach((el) => el.removeAttribute("inert"));
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
      if (restoreFocusRef.current) burger?.focus();
      restoreFocusRef.current = false;
    };
  }, [drawerOpen, closeDrawer]);

  const trapFocus = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key !== "Tab" || !drawerRef.current) return;
    const items = Array.from(drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  // ---------------- desktop mega menu ----------------
  const [megaOpen, setMegaOpen] = useState(false);
  const [megaScope, setMegaScope] = useState<string>("all");
  const [megaPinned, setMegaPinned] = useState(false);
  const megaZoneRef = useRef<HTMLDivElement>(null);
  const megaRef = useRef<HTMLDivElement>(null);
  const allBtnRef = useRef<HTMLButtonElement>(null);
  const afterTriggersRef = useRef<HTMLAnchorElement>(null);
  const closeTimer = useRef<number | null>(null);
  const suppressFocusOpen = useRef(false);

  const clearCloseTimer = () => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };
  const closeMega = useCallback(() => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
    setMegaOpen(false);
    setMegaPinned(false);
  }, []);
  const openMega = (scope = "all") => {
    clearCloseTimer();
    setMegaScope(scope);
    setMegaOpen(true);
  };

  useEffect(() => () => clearCloseTimer(), []);

  useEffect(() => {
    if (!megaOpen) return;
    const onDown = (e: PointerEvent) => {
      if (megaZoneRef.current && !megaZoneRef.current.contains(e.target as Node)) closeMega();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      closeMega();
      suppressFocusOpen.current = true;
      allBtnRef.current?.focus();
      suppressFocusOpen.current = false;
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [megaOpen, closeMega]);

  const isMegaPart = (el: EventTarget | null) =>
    el instanceof Node && (!!megaRef.current?.contains(el) || (el instanceof HTMLElement && el.hasAttribute("data-mega")));

  const triggerProps = (scope: string) => ({
    "data-mega": "",
    "aria-expanded": megaOpen && megaScope === scope,
    "aria-controls": MEGA_ID,
    onMouseEnter: () => openMega(scope),
    onFocus: () => {
      if (!suppressFocusOpen.current) openMega(scope);
    },
    onClick: () => {
      if (megaPinned && megaScope === scope) closeMega();
      else {
        openMega(scope);
        setMegaPinned(true);
      }
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      // Tab order: trigger -> panel links -> rest of the nav row
      if (e.key === "Tab" && !e.shiftKey && megaOpen) {
        const first = megaRef.current?.querySelector<HTMLElement>(FOCUSABLE);
        if (first) {
          e.preventDefault();
          first.focus();
        }
      }
    },
    onBlur: (e: React.FocusEvent) => {
      if (e.relatedTarget && !isMegaPart(e.relatedTarget)) closeMega();
    },
  });

  const onMegaKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || !megaRef.current) return;
    const items = Array.from(megaRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (!e.shiftKey && document.activeElement === items[items.length - 1] && afterTriggersRef.current) {
      e.preventDefault();
      afterTriggersRef.current.focus();
    } else if (e.shiftKey && document.activeElement === items[0]) {
      e.preventDefault();
      suppressFocusOpen.current = true;
      allBtnRef.current?.focus();
      suppressFocusOpen.current = false;
    }
  };

  // ---------------- route changes, ?menu=open, ?mega=open ----------------
  // (links inside the drawer and the mega menu also close them on click, which
  // covers query-only navigation such as one category to another)
  useEffect(() => {
    closeDrawer(false);
    closeMega();
  }, [pathname, closeDrawer, closeMega]);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get("menu") === "open" && !window.matchMedia("(min-width: 1024px)").matches) setDrawerOpen(true);
    if (q.get("mega") === "open") {
      setMegaOpen(true);
      setMegaPinned(true);
    }
  }, []);

  const openSearchFromDrawer = () => {
    closeDrawer(false);
    onOpenSearch?.();
  };

  const cartLabel = `Cart, ${plural(cartCount, "item")}`;
  const groupIsCurrent = (g: NavGroup) => !!currentCategory && g.categories.some((c) => c.id === currentCategory);

  return (
    <>
      <Suspense fallback={null}>
        <CategoryWatcher onChange={onCategory} />
      </Suspense>

      {/* ============ announcement line ============ */}
      <div className="ns-ann" role="region" aria-label="Store promises">
        <div className="ns-ann__marq">
          {[0, 1].map((copy) => (
            <div className="ns-ann__track" key={copy} aria-hidden={copy === 1 ? true : undefined}>
              {ANN_FACTS.map((fact) => (
                <span key={fact}>{fact}</span>
              ))}
              <span>{ANN_PHONE}</span>
            </div>
          ))}
        </div>
        <div className="ns-ann__static ns-wrap">
          <div className="ns-ann__facts">
            {ANN_FACTS.map((fact) => (
              <span key={fact}>{fact}</span>
            ))}
          </div>
          <div className="ns-ann__contact">
            {HOURS_SHORT}
            <a href={WA_URL} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon className="ns-i ns-i--f" />
              {ANN_PHONE}
            </a>
          </div>
        </div>
      </div>

      {/* ============ header ============ */}
      <header className="ns-hdr">
        <div className="ns-hdr__row ns-wrap">
          <button
            ref={burgerRef}
            className="ns-icon-btn ns-hdr__burger"
            type="button"
            aria-label="Open menu"
            aria-controls={DRAWER_ID}
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen(true)}
          >
            <Menu className="ns-i" aria-hidden="true" />
          </button>

          {/* No priority on the 44px logo: only the page's own LCP photo (hero / product
              gallery) is preloaded (SEO audit 8 Dec 2026, HA-12). */}
          <Brand label="Hasnain Auto Decoration Accessories, home" />

          {/* desktop: the search field is a button that opens the search modal */}
          <button className="ns-search" type="button" onClick={onOpenSearch} aria-label="Search products">
            <span className="ns-search__ph">Search LED, H4, 9005, REGO, Mother…</span>
            <span className="ns-search__go" aria-hidden="true">
              <Search className="ns-i" />
            </span>
          </button>

          <button className="ns-icon-btn js-search" type="button" aria-label="Search products" onClick={onOpenSearch}>
            <Search className="ns-i" aria-hidden="true" />
          </button>

          <button
            className="ns-icon-btn js-theme"
            type="button"
            aria-label="Lights off"
            aria-pressed={isDark}
            title="Lights off"
            onClick={toggleTheme}
          >
            <Moon className="ns-i" aria-hidden="true" />
          </button>

          {selectedVehicle && (
            <span className="ns-hdr__car">
              <Car className="ns-i" aria-hidden="true" />
              {selectedVehicle.make} {selectedVehicle.model}
            </span>
          )}

          <a className="ns-hdr__wa" href={WA_URL} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon className="ns-i ns-i--f" />
            {PHONE_LOCAL}
          </a>

          <button className="ns-icon-btn ns-cart" type="button" aria-label={cartLabel} onClick={openCart}>
            <ShoppingCart className="ns-i" aria-hidden="true" />
            <span className="ns-cart__label" aria-hidden="true">
              Cart
            </span>
            {cartCount > 0 && (
              <span className="ns-cart__n" aria-hidden="true">
                {cartCount}
              </span>
            )}
          </button>
        </div>

        {/* desktop nav row + mega menu */}
        <div
          ref={megaZoneRef}
          onMouseEnter={clearCloseTimer}
          onMouseLeave={() => {
            if (megaPinned || !megaOpen) return;
            clearCloseTimer();
            closeTimer.current = window.setTimeout(closeMega, 180);
          }}
        >
          <nav className="ns-nav" aria-label="Main">
            <div className="ns-wrap ns-nav__in">
              <button ref={allBtnRef} className="ns-nav__all" type="button" {...triggerProps("all")}>
                <LayoutGrid className="ns-i" aria-hidden="true" />
                All Categories
                <ChevronDown className="ns-i" aria-hidden="true" />
              </button>
              {NAV_GROUPS.map((group) => (
                <button
                  key={group.id}
                  className="ns-nav__link"
                  type="button"
                  aria-current={groupIsCurrent(group) ? "true" : undefined}
                  {...triggerProps(group.id)}
                >
                  {groupLabel(group)}
                </button>
              ))}
              {POSHISH && (
                <button
                  className="ns-nav__link"
                  type="button"
                  aria-current={currentCategory === POSHISH.id ? "page" : undefined}
                  {...triggerProps("poshish")}
                >
                  {POSHISH.name}
                </button>
              )}
              <button
                className="ns-nav__link"
                type="button"
                aria-current={pathname === "/shop" && !currentCategory ? "page" : undefined}
                {...triggerProps("products")}
              >
                All Products
              </button>
              <button
                className="ns-nav__link"
                type="button"
                aria-current={pathname === "/contact" ? "page" : undefined}
                {...triggerProps("about")}
              >
                About Us
              </button>
              <Link ref={afterTriggersRef} className="ns-nav__link ns-nav__finder" href="/#finder">
                <BeamIcon />
                Find LEDs for my car
              </Link>
            </div>
          </nav>

          <div
            ref={megaRef}
            className={`ns-mega ns-mega--${megaScope}${megaOpen ? " is-open" : ""}`}
            id={MEGA_ID}
            role="region"
            aria-label={`${megaScope} menu`}
            onKeyDown={onMegaKeyDown}
            onBlur={(e) => {
              if (e.relatedTarget && !isMegaPart(e.relatedTarget)) closeMega();
            }}
          >
            <div className="ns-wrap ns-mega__in">
              {NAV_GROUPS.filter((group) => megaScope === "all" || group.id === megaScope).map((group) => (
                <div key={group.id}>
                  <p className="ns-mega__hd">
                    <Slashes />
                    {groupLabel(group)}
                    <small>{catCount(group.categories.length)}</small>
                  </p>
                  <div className="ns-mega__list">
                    {group.categories.map((cat) => (
                      <Link
                        key={cat.id}
                        className="ns-mega__item"
                        href={cat.href}
                        aria-current={currentCategory === cat.id ? "page" : undefined}
                        onClick={closeMega}
                      >
                        <Image src={cat.image} alt="" width={48} height={48} sizes="48px" />
                        <span>
                          <b>{cat.name}</b>
                          <small>{plural(cat.count, "product")}</small>
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
              {megaScope === "products" && (
                <div>
                  <p className="ns-mega__hd"><Slashes />All Products<small>{ACTIVE_PRODUCTS_DATA.length} products</small></p>
                  <div className="ns-mega__products">
                    {ACTIVE_PRODUCTS_DATA.map((product) => (
                      <Link key={product.slug} className="ns-mega__item" href={`/product/${product.slug}/`} onClick={closeMega}>
                        <Image src={product.images[0]} alt="" width={48} height={48} sizes="48px" />
                        <span><b>{product.name}</b><small>Rs {(product.salePrice || product.price).toLocaleString("en-PK")}</small></span>
                      </Link>
                    ))}
                  </div>
                  <Link className="ns-more" href="/shop" onClick={closeMega}>View all products <ArrowRight className="ns-i" aria-hidden="true" /></Link>
                </div>
              )}
              {megaScope === "poshish" && POSHISH && (
                <>
                  <div>
                    <p className="ns-mega__hd"><Slashes />Custom Poshish<small>{POSHISH.count} tiers</small></p>
                    <div className="ns-mega__list">
                      {SEAT_COVER_QUALITIES.map((grade) => (
                        <Link key={grade.label} className="ns-mega__item" href={POSHISH.href} onClick={closeMega}>
                          <Image src={POSHISH.image} alt="" width={48} height={48} sizes="48px" />
                          <span><b>{grade.label} Poshish</b><small>from Rs {grade.hatchbackPrice.toLocaleString("en-PK")}</small></span>
                        </Link>
                      ))}
                    </div>
                  </div>
                  <Link className="ns-mega__feat" href={POSHISH.href} onClick={closeMega}>
                    <Image src={POSHISH.image} alt="" width={600} height={450} sizes="300px" />
                    <b>{POSHISH.name}</b>
                    <span>Hand-stitched and custom-fitted for any car.</span>
                    <span className="ns-more">See the {POSHISH.count} tiers <ArrowRight className="ns-i" aria-hidden="true" /></span>
                  </Link>
                </>
              )}
              {megaScope === "about" && (
                <div>
                  <p className="ns-mega__hd"><Slashes />About Us<small>Hasnain Auto</small></p>
                  <div className="ns-mega__list">
                    {[
                      ["About Us", "/contact", "Store and contact details"],
                      ["Showroom", "/#visit", "Walk in Today"],
                      ["Shop by Car", "/shop-by-car", "Find parts for your car"],
                      ["Categories", "/categories", "All collections"],
                      ["All Products", "/shop", "Browse the full shop"],
                    ].map(([label, href, note]) => (
                      <Link key={href} className="ns-mega__item" href={href} onClick={closeMega}>
                        <span><b>{label}</b><small>{note}</small></span>
                      </Link>
                    ))}
                    <a className="ns-mega__item" href={WA_URL} target="_blank" rel="noopener noreferrer" onClick={closeMega}>
                      <WhatsAppIcon className="ns-i ns-i--f" /><span><b>WhatsApp</b><small>{PHONE_LOCAL}</small></span>
                    </a>
                  </div>
                </div>
              )}
              {POSHISH && megaScope !== "lighting" && megaScope !== "poshish" && megaScope !== "about" && megaScope !== "products" && (
                <Link className="ns-mega__feat" href={POSHISH.href} onClick={closeMega}>
                  <Image src={POSHISH.image} alt="" width={600} height={450} sizes="300px" />
                  <b>{POSHISH.name}</b>
                  <span>
                    Hand-stitched and custom-fitted for any car. {POSHISH.count} tiers
                    {POSHISH_FROM > 0 ? ` from Rs ${POSHISH_FROM.toLocaleString("en-US")}` : ""}.
                  </span>
                  <span className="ns-more">
                    See the {POSHISH.count} tiers <ArrowRight className="ns-i" aria-hidden="true" />
                  </span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ============ phone + tablet quick category rail ============ */}
      <nav className={`ns-rail${railHidden ? " is-hidden" : ""}`} aria-label="Quick categories">
        <div className="ns-rail__scroll" ref={railScrollRef}>
          {NAV_GROUPS.map((group) => (
            <React.Fragment key={group.id}>
              <span className="ns-rail__tag">{groupLabel(group)}</span>
              {group.categories.map((cat) => (
                <Link
                  key={cat.id}
                  className="ns-chip"
                  href={cat.href}
                  data-cat={cat.id}
                  aria-current={currentCategory === cat.id ? "page" : undefined}
                >
                  <span>{cat.name}</span>
                </Link>
              ))}
            </React.Fragment>
          ))}
        </div>
      </nav>

      {/* ============ phone menu drawer ============ */}
      <div
        ref={scrimRef}
        className={`ns-scrim${drawerOpen ? " is-open" : ""}`}
        aria-hidden="true"
        onClick={() => closeDrawer(true)}
      />
      <aside
        ref={drawerRef}
        className={`ns-drawer${drawerOpen ? " is-open" : ""}`}
        id={DRAWER_ID}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        aria-hidden={drawerOpen ? undefined : true}
        onKeyDown={trapFocus}
      >
        <div className="ns-drawer__hd">
          <Brand label="Hasnain Auto, home" onClick={() => closeDrawer(false)} />
          <button
            ref={drawerCloseRef}
            className="ns-icon-btn"
            type="button"
            aria-label="Close menu"
            onClick={() => closeDrawer(true)}
          >
            <X className="ns-i" aria-hidden="true" />
          </button>
        </div>

        <div className="ns-drawer__scroll">
          {selectedVehicle && (
            <p className="ns-drawer__car">
              <Car className="ns-i" aria-hidden="true" />
              My car: {selectedVehicle.make} {selectedVehicle.model} {selectedVehicle.year || ""}
            </p>
          )}
          <button className="ns-drawer__search" type="button" onClick={openSearchFromDrawer}>
            <Search className="ns-i" aria-hidden="true" />
            Search LED, H4, 9005, REGO…
          </button>

          {NAV_GROUPS.map((group) => (
            <React.Fragment key={group.id}>
              <p className="ns-drawer__grp">
                <Slashes />
                {groupLabel(group)}
                <small>{catCount(group.categories.length)}</small>
              </p>
              <div className="ns-drawer__cats">
                {group.categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={cat.href}
                    aria-label={`${cat.name}, ${plural(cat.count, "product")}`}
                    aria-current={currentCategory === cat.id ? "page" : undefined}
                    onClick={() => closeDrawer(false)}
                  >
                    <Image src={cat.image} alt="" width={36} height={36} sizes="36px" />
                    <span>
                      {cat.name}
                      <i>{cat.count}</i>
                    </span>
                  </Link>
                ))}
              </div>
            </React.Fragment>
          ))}

          <div className="ns-drawer__links">
            <Link
              href="/shop"
              aria-current={pathname === "/shop" && !currentCategory ? "page" : undefined}
              onClick={() => closeDrawer(false)}
            >
              All Products
            </Link>
            <Link
              href="/contact"
              aria-current={pathname === "/contact" ? "page" : undefined}
              onClick={() => closeDrawer(false)}
            >
              About Us
            </Link>
            <Link href="/#visit" onClick={() => closeDrawer(false)}>
              Showroom
            </Link>
            <Link
              href="/shop-by-car"
              aria-current={pathname === "/shop-by-car" ? "page" : undefined}
              onClick={() => closeDrawer(false)}
            >
              Shop by Car
            </Link>
            <Link
              href="/categories"
              aria-current={pathname === "/categories" ? "page" : undefined}
              onClick={() => closeDrawer(false)}
            >
              Categories
            </Link>
          </div>
        </div>

        <div className="ns-drawer__ft">
          <button className="ns-btn ns-btn--chrome js-theme" type="button" aria-pressed={isDark} onClick={toggleTheme}>
            <Moon className="ns-i" aria-hidden="true" />
            Lights off
          </button>
          <a className="ns-btn ns-btn--wa" href={WA_URL} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon className="ns-i ns-i--f" />
            WhatsApp
          </a>
        </div>
      </aside>
    </>
  );
};
