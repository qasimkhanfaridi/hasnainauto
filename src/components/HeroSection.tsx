"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Banknote, ChevronLeft, ChevronRight, Flame, Plug, ShieldCheck, ShoppingCart, Wrench } from "lucide-react";
import { PRODUCTS_DATA, HOT_DEAL_SLUGS, Product } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { useVehicle } from "@/context/VehicleContext";
import { createConsultationWhatsAppUrl, createSingleProductWhatsAppUrl } from "@/utils/whatsapp";
import { needsSocketChoice } from "@/utils/productSpecs";
import { codLine } from "@/utils/delivery";
import { WhatsAppIcon } from "@/components/ui/icons";
import { categoryHref } from "@/config/navigation";

interface HeroSectionProps {
  onOpenQuickOrder?: () => void;
}

/* Night Showroom hero (2026-12-07): full-bleed photo slides that cross-fade
   in one grid cell (.ns-hero__slide), 6s each, paused on hover, focus and
   touch, and never auto-advancing under reduced motion.
   Headlight flares only where docs/design-system.md gives coordinates for
   the slide photo (the red Civic X); every other slide has none. */
interface HeroSlide {
  tag: string;
  line1: string;
  line2: string;
  label: string;
  text: string;
  image: string;
  imageAlt: string;
  ctaHref: string;
  ctaText: string;
  flares: boolean;
}

const HERO_SLIDES: readonly HeroSlide[] = [
  {
    tag: "LED Headlights · Brighter Nights",
    line1: "See Farther",
    line2: "Drive Safer",
    label: "See farther, drive safer",
    text: "Powerful LED headlights: brighter road, sharper cutoff, zero glare. Fitted free at our Saddar Rawalpindi workshop.",
    image: "/images/hero-civic-x-red.jpg",
    imageAlt: "Red Honda Civic with LED headlights switched on inside the Hasnain Auto showroom",
    // Same URL as the header / footer link for this collection (src/config/navigation.ts).
    ctaHref: categoryHref("low-beam"),
    ctaText: "Shop LED Lights",
    flares: true,
  },
  {
    tag: "Night Driving · Upgraded",
    line1: "Own the Night",
    line2: "With LED Power",
    label: "Own the night with LED power",
    text: "Fog-proof beams, Canbus-ready drivers and crisp 6500K white light, built for Pakistani highways, city streets and winter fog.",
    image: "/images/hero-night-cars.jpg",
    imageAlt: "Two cars driving at night with bright LED headlights on",
    ctaHref: "/shop",
    ctaText: "Explore Lights",
    flares: false,
  },
];

/* Hot Deals: real products, prices and images from src/data/products.ts.
   The slug list lives in products.ts (HOT_DEAL_SLUGS); the cart drawer
   imports the same list. */
const HOT_DEALS: Product[] = HOT_DEAL_SLUGS.map((slug) => PRODUCTS_DATA.find((p) => p.slug === slug)).filter(
  (p): p is Product => Boolean(p)
);

const formatNumber = (value: number) => value.toLocaleString("en-PK");

/* A deal whose kit comes in more than one socket (KTM Ai: "H4 / H11 / 9005 / 9006") must
   not be ordered from here: the cart and the COD order would carry no socket. Its button
   opens the product page, where the customer picks one. The rule itself (needsSocketChoice)
   is shared with the product card and the quick view: src/utils/productSpecs.ts. */

/** true when the visitor asked for reduced motion (carousels then never auto-advance). */
function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);
  return reduced;
}

/** Pause state for a carousel: hover, keyboard focus inside, or touch. */
function usePause() {
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [touched, setTouched] = useState(false);
  const handlers = {
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => setHover(false),
    onFocus: () => setFocus(true),
    onBlur: (e: React.FocusEvent<HTMLElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocus(false);
    },
  };
  return { paused: hover || focus || touched, handlers, setTouched };
}

/* ---------------------------------------------------------------- hot deals */
function HotDeals() {
  const { addToCart, openCart } = useCart();
  const { selectedVehicle } = useVehicle();
  const reduced = useReducedMotion();
  const { paused, handlers, setTouched } = usePause();
  const [index, setIndex] = useState(0);
  const count = HOT_DEALS.length;

  const goTo = useCallback((next: number) => setIndex(((next % count) + count) % count), [count]);

  useEffect(() => {
    if (count <= 1 || paused || reduced) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % count), 5000);
    return () => window.clearInterval(id);
  }, [count, paused, reduced]);

  if (count === 0) return null;

  const order = (deal: Product) => {
    addToCart(deal, 1, deal.variants?.[0]?.options?.[0], deal.salePrice || deal.price);
    openCart();
  };

  return (
    <article
      className="ns-deal"
      aria-roledescription="carousel"
      aria-label="Hot deals"
      {...handlers}
      onTouchStart={() => setTouched(true)}
    >
      <header className="ns-deal__hd">
        <h2 className="ns-deal__tag">
          <Flame className="ns-i" aria-hidden="true" />
          Hot Deals
        </h2>
        <span className="ns-deal__segs" aria-hidden="true">
          {HOT_DEALS.map((d, i) => (
            <i key={d.slug} className={i === index ? "is-on" : undefined} />
          ))}
        </span>
        <button className="ns-icon-btn" type="button" aria-label="Previous deal" onClick={() => goTo(index - 1)}>
          <ChevronLeft className="ns-i" aria-hidden="true" />
        </button>
        <button className="ns-icon-btn" type="button" aria-label="Next deal" onClick={() => goTo(index + 1)}>
          <ChevronRight className="ns-i" aria-hidden="true" />
        </button>
      </header>

      <div className="ns-deal__stage">
        {HOT_DEALS.map((deal, i) => {
          const on = i === index;
          const now = deal.salePrice || deal.price;
          const was = deal.originalPrice && deal.originalPrice > now ? deal.originalPrice : 0;
          const isLed = deal.category === "led-lights";
          return (
            <div
              key={deal.slug}
              className={`ns-deal__slide${on ? " is-on" : ""}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              aria-hidden={on ? undefined : true}
            >
              <div className="ns-deal__side">
                <Link className="ns-plate" href={`/product/${deal.slug}`} tabIndex={on ? undefined : -1}>
                  <Image
                    src={deal.images[0]}
                    alt={deal.name}
                    fill
                    sizes="(min-width: 1024px) 200px, (min-width: 480px) 180px, 140px"
                  />
                </Link>
                {/* Approved trust fact, LED lights only (never on poshish). */}
                {isLed && (
                  <p className="ns-deal__warranty">
                    <ShieldCheck className="ns-i" aria-hidden="true" />
                    1-Year Replacement Warranty
                  </p>
                )}
              </div>
              <div className="ns-deal__body">
                <p className="ns-cat">
                  {deal.subcategory || deal.category.replace(/-/g, " ")} · {i + 1} of {count}
                </p>
                <h3 className="ns-deal__name">
                  <Link href={`/product/${deal.slug}`} tabIndex={on ? undefined : -1}>
                    {deal.name}
                  </Link>
                </h3>
                <p className="ns-price">
                  <span className="ns-price__rs">Rs</span>
                  <span className="ns-price__now">{formatNumber(now)}</span>
                  {was > 0 && <s className="ns-price__was">Rs {formatNumber(was)}</s>}
                </p>
                <p className="ns-cod">{codLine(now)}</p>
                <div className="ns-actions">
                  {needsSocketChoice(deal) ? (
                    <Link
                      className="ns-btn ns-btn--primary ns-btn--sm"
                      href={`/product/${deal.slug}/`}
                      tabIndex={on ? undefined : -1}
                      aria-label={`Choose socket for ${deal.name}`}
                    >
                      {/* No icon on purpose: with one, "Choose socket" is wider than this
                          button at 360px and 1024px and .ns-btn clips it (same as "Choose size"
                          in ProductCard). */}
                      Choose socket
                    </Link>
                  ) : (
                    <button
                      className="ns-btn ns-btn--primary ns-btn--sm"
                      type="button"
                      onClick={() => order(deal)}
                      tabIndex={on ? undefined : -1}
                      aria-label={`Order ${deal.name}`}
                    >
                      <ShoppingCart className="ns-i" aria-hidden="true" />
                      Order now
                    </button>
                  )}
                  <a
                    className="ns-btn ns-btn--wa ns-btn--sm ns-btn--sq"
                    href={createSingleProductWhatsAppUrl(deal, 1, deal.variants?.[0]?.options?.[0], selectedVehicle)}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={on ? undefined : -1}
                    aria-label={`Order ${deal.name} on WhatsApp`}
                  >
                    <WhatsAppIcon className="ns-i ns-i--f" />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
}

/* ---------------------------------------------------------------- trust */
const TRUST = [
  { icon: Banknote, title: "Cash on Delivery", sub: "All over Pakistan" },
  { icon: ShieldCheck, title: "1-Year Warranty", sub: "LED lights, except M8 Pro, Blaze 2000" },
  { icon: Plug, title: "Canbus Error-Free", sub: "Plug & play, no wire cutting" },
  { icon: Wrench, title: "Free Fitting", sub: "Beam calibration at the Saddar workshop" },
] as const;

/* ---------------------------------------------------------------- hero */
export const HeroSection: React.FC<HeroSectionProps> = () => {
  const reduced = useReducedMotion();
  const { paused, handlers, setTouched } = usePause();
  const [index, setIndex] = useState(0);
  const count = HERO_SLIDES.length;
  const touchStartX = useRef<number | null>(null);

  const goTo = useCallback((next: number) => setIndex(((next % count) + count) % count), [count]);

  useEffect(() => {
    if (count <= 1 || paused || reduced) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % count), 6000);
    return () => window.clearInterval(id);
  }, [count, paused, reduced]);

  const onTouchStart = (e: React.TouchEvent) => {
    setTouched(true);
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 40) goTo(delta > 0 ? index + 1 : index - 1);
    touchStartX.current = null;
  };

  const waUrl = createConsultationWhatsAppUrl();

  return (
    <>
      <section
        className={`ns-hero${paused ? " is-paused" : ""}`}
        aria-roledescription="carousel"
        aria-label="Featured"
        {...handlers}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div className="ns-hero__slides">
          {HERO_SLIDES.map((slide, i) => {
            const on = i === index;
            return (
              <div
                key={slide.image}
                className={`ns-hero__slide${on ? " is-on" : ""}`}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}: ${slide.label}`}
              >
                <div className="ns-hero__media">
                  <Image src={slide.image} alt={slide.imageAlt} fill priority={i === 0} sizes="100vw" />
                  {slide.flares && (
                    <>
                      <span className="ns-flare ns-flare--l" aria-hidden="true" />
                      <span className="ns-flare ns-flare--r" aria-hidden="true" />
                    </>
                  )}
                </div>
                <div className="ns-hero__body ns-wrap">
                  <p className="ns-hero__tag">
                    <span>{slide.tag}</span>
                  </p>
                  {/* The slogan is a styled line, not a heading: the homepage's one H1 states the
                      business in the intro band below the hero (SEO audit 8 Dec 2026, HA-02). */}
                  <p className="ns-display">
                    <span className="ns-chrome">{slide.line1}</span>
                    <span className="ns-hot">{slide.line2}</span>
                  </p>
                  <i className="ns-drl" aria-hidden="true" />
                  <p className="ns-hero__text">{slide.text}</p>
                  <div className="ns-hero__cta">
                    <Link className="ns-btn ns-btn--primary ns-btn--tail" href={slide.ctaHref} tabIndex={on ? undefined : -1}>
                      {slide.ctaText}
                      <ArrowRight className="ns-i" aria-hidden="true" />
                    </Link>
                    <a
                      className="ns-btn ns-btn--chrome"
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Chat on WhatsApp"
                      tabIndex={on ? undefined : -1}
                    >
                      <WhatsAppIcon className="ns-i ns-i--f" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {count > 1 && (
          <div className="ns-hero__pager" role="group" aria-label="Slides">
            <span className="ns-hero__count" aria-hidden="true">
              <b>{String(index + 1).padStart(2, "0")}</b> / {String(count).padStart(2, "0")}
            </span>
            {HERO_SLIDES.map((slide, i) => (
              <button
                key={slide.image}
                className={`ns-hero__dot${i === index ? " is-on" : ""}`}
                type="button"
                aria-label={`Slide ${i + 1}: ${slide.label}`}
                aria-current={i === index ? "true" : undefined}
                onClick={() => goTo(i)}
              >
                <i />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* hot deals + trust strip */}
      <section className="ns-console" aria-label="Hot deals and store promises">
        <div className="ns-wrap ns-console__grid">
          <HotDeals />
          <ul className="ns-trust">
            {TRUST.map(({ icon: Icon, title, sub }) => (
              <li key={title}>
                <span className="ns-trust__ic">
                  <Icon className="ns-i" aria-hidden="true" />
                </span>
                <div>
                  <b>{title}</b>
                  <small>{sub}</small>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
};
