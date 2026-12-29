"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound, useRouter } from "next/navigation";
import {
  Star,
  ShoppingBag,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  Maximize2,
  Play,
  Minus,
  Plus,
  ShieldCheck,
  Plug,
  Wrench,
  X,
} from "lucide-react";
import {
  PRODUCTS_DATA,
  SEAT_COVER_QUALITIES,
  COVER_COLORS,
  COLLECTIONS_LIST,
  COLLECTION_PRODUCT_SLUGS,
  SeatCoverQuality,
  CoverColor,
  POSHISH_CAR_SIZES,
  PoshishCarSize,
  PoshishPricedSize,
  poshishPrice,
  poshishSizeForModel,
  poshishGradeFor,
} from "@/data/products";
import { BUSINESS_CONFIG } from "@/config/business";
import { POSHISH_MADE_TO_ORDER, POSHISH_READY_DAYS } from "@/utils/poshish";
import { categoryHref } from "@/config/navigation";
import { collectionSlugForId } from "@/app/collections/collection-urls";
import { COLLECTION_PAGES, getCollectionPage, textParts } from "@/data/collections-seo";
import { useCart } from "@/context/CartContext";
import { useVehicle } from "@/context/VehicleContext";
import { createSingleProductWhatsAppUrl } from "@/utils/whatsapp";
import { productHeadlightSockets } from "@/utils/productSpecs";
import { codLine, deliveryFeeFor, FREE_DELIVERY_NOTE } from "@/utils/delivery";
import { ProductCard } from "@/components/ProductCard";
import { ProductFitmentVerifier } from "@/components/ProductFitmentVerifier";
import { GoogleRating } from "@/components/GoogleRating";
import { QuickCodModal } from "@/components/QuickCodModal";
import { ShareLine } from "@/components/ShareLine";
import { WhatsAppIcon } from "@/components/ui/icons";

const fmt = (n: number) => n.toLocaleString("en-PK");

// How long a tap on the video thumbnail counts as "play it when the slide arrives" (ms). The
// animated scroll to the slide takes well under a second.
const VIDEO_ASK_MS = 3000;

// The 14-point warranty policy (sumair's decision, 2026-11-20). Not shown on
// poshish products: these points are about sealed LED packaging. Poshish shows
// its own 5-year warranty in the assurance list instead.
const WARRANTY_POINTS = [
  "All products are in original packaging and the warranty seal is intact.",
  "No alteration or work has been performed on the product for the purpose of fitment.",
  "Water damage is not covered under the warranty.",
  "Accident or theft is not covered under the warranty claim.",
  "Warranty starts from the date the item is purchased.",
  "For items delivered to an address, the warranty period starts from the delivery date.",
  "All warranty claims will be processed upon inspection, which will be accepted or rejected under the provided conditions.",
  "In case of a claim, the warranty will remain under the original warranty period; no new warranty will be issued for the replacement.",
  "Installation charges are not refundable or transferable.",
  "Items that are faulty will be replaced or repaired to their original functionality as purchased.",
  "Replacement is only issued for items that are faulty.",
  "Refunds will take up to 5 working days from the date they have been accepted.",
  "Returns are at the expense of the customer; Hasnain Auto is not liable for any shipping charges.",
  "Hasnain Auto is not liable for damage due to improper installation or alteration to the vehicle or item.",
];

// Return rule for normal products (owner, 25 Dec 2026): an unused item can come back within
// 7 days. RETURN_DAYS is read by this list AND by the structured data below
// (merchantReturnDays), so the page and what Google reads cannot say different things.
// public/llms.txt repeats the rule by hand: change it too.
const RETURN_DAYS = 7;
const RETURN_POINTS = [
  `You can return an unused item within ${RETURN_DAYS} days of receiving it.`,
  "Items must be returned in their original packaging with the warranty seal intact.",
  "Returns are at the expense of the customer; Hasnain Auto is not liable for any shipping charges.",
  "Refunds will take up to 5 working days from the date they have been accepted.",
  "Installation charges are not refundable or transferable.",
  "A faulty item is replaced or repaired after inspection.",
];

// Seat covers (poshish) are made to order (owner, 25 Dec 2026): ready in 3 to 5 days, no
// change-of-mind returns, a wrong fit or a fault is fixed or remade free. Their own list:
// the points above are about sealed, boxed goods. The days and the visible line come from
// src/utils/poshish.ts; the same days go into the structured data below (handlingTime).
// public/llms.txt repeats these facts by hand: change it too.
const RETURN_POINTS_POSHISH = [
  "Seat covers are made to order for your car, so they cannot be returned for a change of mind.",
  "If the fit is wrong or there is a fault, we fix it or remake it free of charge.",
];

// "[text](/path/)" in a paragraph or bullet is a link to another page of this site (29 Dec 2026).
const withLinks = (text: string) =>
  textParts(text).map((part, i) =>
    typeof part === "string" ? (
      part
    ) : (
      <Link key={i} href={part.href} className="font-semibold text-ink underline underline-offset-[3px] hover:text-price">
        {part.text}
      </Link>
    )
  );

// Renders a product description: lines ending in ":" or "?" and ALL-CAPS
// lines are headings, "- "/"• "/"✔" lines are bullets (red slash bullets),
// "Label | Value" lines are spec rows (.ns-table), "---" is a separator.
function DescriptionBlock({ text }: { text: string }) {
  const blocks: React.ReactNode[] = [];
  let bullets: string[] = [];
  let rows: [string, string][] = [];
  let k = 0;
  const flush = () => {
    if (bullets.length) {
      const items = bullets;
      blocks.push(
        <ul key={k++}>
          {items.map((b, i) => (
            <li key={i}>{withLinks(b)}</li>
          ))}
        </ul>
      );
      bullets = [];
    }
    if (rows.length) {
      const rs = rows;
      blocks.push(
        <dl key={k++} className="ns-table">
          {rs.map(([label, value], i) => (
            <div key={i} className="ns-table__row">
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      );
      rows = [];
    }
  };
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line || /^-{3,}$/.test(line)) { flush(); continue; }
    if (line === "Specification | Details") continue;
    if (line.startsWith("- ") || line.startsWith("• ") || line.startsWith("✔️") || line.startsWith("✔")) {
      if (rows.length) flush();
      bullets.push(line.replace(/^(- |• |✔️ ?|✔ ?)/, "").replace(/\*\*/g, ""));
      continue;
    }
    if ((line.match(/ \| /g) || []).length === 1) {
      if (bullets.length) flush();
      const [a, b] = line.split(" | ");
      rows.push([a.replace(/\*\*/g, ""), b.replace(/\*\*/g, "")]);
      continue;
    }
    flush();
    const clean = line.replace(/\*\*/g, "");
    const isHeading =
      clean.endsWith(":") ||
      clean.endsWith("?") ||
      (clean.length <= 90 && /[A-Z]/.test(clean) && clean === clean.toUpperCase());
    blocks.push(isHeading ? <h3 key={k++}>{clean}</h3> : <p key={k++}>{withLinks(clean)}</p>);
  }
  flush();
  return <div className="ns-desc">{blocks}</div>;
}

function PolicyAccordion({
  id,
  title,
  open,
  onToggle,
  children,
}: {
  id: string;
  title: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div>
      <button type="button" className="ns-acc__hd" onClick={onToggle} aria-expanded={open} aria-controls={id}>
        {title}
        <Plus className="ns-i" aria-hidden="true" />
      </button>
      {open && (
        <div className="ns-acc__body" id={id}>
          {children}
        </div>
      )}
    </div>
  );
}

interface ProductPageProps {
  params: {
    slug: string;
  };
}

export default function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = params;
  const product = PRODUCTS_DATA.find((p) => p.slug === slug);

  if (!product) {
    notFound();
  }

  const { addToCart, openCart } = useCart();
  const { selectedVehicle } = useVehicle();
  const router = useRouter();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<string>(product.variants?.[0]?.options?.[0] || "");

  // Beam position + direct socket (2026-11-20, sumair): two extra order
  // options on headlight-socket products. Both ride into the cart item, the
  // COD order and the WhatsApp message. The socket choices are the kit's own
  // (productHeadlightSockets reads its "Socket" specification): offering all
  // five on every kit let an H4-only kit be ordered in 9005 (owner, 22 Dec 2026).
  const socketOptions = productHeadlightSockets(product);
  const hasSockets = socketOptions.length > 0;
  const [selectedBeam, setSelectedBeam] = useState<string>("");
  // A kit with one socket has it selected. A kit with several starts with none and the
  // customer picks, so an order never carries a socket nobody chose (H4 used to be pre-selected,
  // also for a car that takes 9005).
  const [selectedSocket, setSelectedSocket] = useState<string>(socketOptions.length === 1 ? socketOptions[0] : "");
  const socketMissing = socketOptions.length > 1 && !selectedSocket;
  const [socketPrompt, setSocketPrompt] = useState(false);
  const socketRef = useRef<HTMLDivElement>(null);
  const fitment = hasSockets ? { beam: selectedBeam || undefined, socket: selectedSocket || undefined } : undefined;

  const [quantity, setQuantity] = useState(1);
  const [codOpen, setCodOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);
  const [recentProducts, setRecentProducts] = useState<typeof PRODUCTS_DATA>([]);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewName, setReviewName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");

  // Recently viewed (this browser's history).
  useEffect(() => {
    try {
      const list: string[] = JSON.parse(localStorage.getItem("hasnain_recently_viewed") || "[]");
      setRecentProducts(
        list
          .filter((x) => x !== product.slug)
          .map((x) => PRODUCTS_DATA.find((p) => p.slug === x))
          .filter(Boolean)
          .slice(0, 4) as typeof PRODUCTS_DATA
      );
      localStorage.setItem(
        "hasnain_recently_viewed",
        JSON.stringify([product.slug, ...list.filter((x) => x !== product.slug)].slice(0, 8))
      );
    } catch {}
  }, [product.slug]);

  const reviewWhatsAppUrl = `https://wa.me/${BUSINESS_CONFIG.whatsappRaw}?text=${encodeURIComponent(
    `Assalam-o-Alaikum ${BUSINESS_CONFIG.name},\n\nI want to write a review for *${product.name}*:\n\n*Rating:* ${"★".repeat(reviewRating)}${"☆".repeat(5 - reviewRating)}\n*Name:* ${reviewName || "Customer"}\n*Review:* ${reviewText}`
  )}`;

  // Seat cover configurator: opens on this page's own grade.
  const [selectedQuality, setSelectedQuality] = useState<SeatCoverQuality>(
    SEAT_COVER_QUALITIES.find((q) => q.productSlug === product.slug) ||
      SEAT_COVER_QUALITIES.find((q) => q.id === "ST8") ||
      SEAT_COVER_QUALITIES[0]
  );
  const [selectedColor, setSelectedColor] = useState<CoverColor>(COVER_COLORS[0]);

  // Price: the shop's two prices per grade, hatchback or sedan (owner, 2026-12-08). The saved
  // car only picks the starting size (models in POSHISH_HATCHBACK_MODELS start on hatchback,
  // POSHISH_SUV_MODELS on SUV / 4x4, all others on sedan; not the old price multipliers, which
  // are below 1 for sedans like City and Yaris); the customer can always switch.
  const savedSize = poshishSizeForModel(selectedVehicle?.model);
  const [carSize, setCarSize] = useState<PoshishCarSize>(savedSize);
  useEffect(() => {
    setCarSize(savedSize);
  }, [savedSize]);
  const carSizeLabel = POSHISH_CAR_SIZES.find((s) => s.id === carSize)?.label || "Sedan";
  // SUV / 4x4 has no price (quoted on WhatsApp): every buy path below checks suvQuote and becomes
  // one WhatsApp quote button. pricedSize falls back to sedan only so baseUnitPrice stays a real
  // number for the JSON-LD Offer; nothing shows or charges it while suvQuote is true.
  const suvQuote = !!product.isSeatCover && carSize === "suv";
  const pricedSize: PoshishPricedSize = carSize === "suv" ? "sedan" : carSize;
  const baseUnitPrice = product.isSeatCover
    ? poshishPrice(selectedQuality, pricedSize) + selectedColor.surcharge
    : product.salePrice || product.price;

  // Struck price + discount only with a real old price (never on the configured poshish price).
  const oldPrice =
    !product.isSeatCover && product.originalPrice && product.originalPrice > baseUnitPrice ? product.originalPrice : 0;
  const discountPercent = oldPrice ? Math.round(((oldPrice - baseUnitPrice) / oldPrice) * 100) : 0;

  const isLed = product.category === "led-lights";
  // "Canbus error-free" and "free fitting and beam calibration" are facts about car headlight kits
  // (bulbs and projector lenses, all filed as "Headlight LEDs"), not off-road bars, interior bulbs
  // or the motorcycle pods (also filed as "Headlight LEDs", Type "Motorcycle headlight").
  const isHeadlightKit =
    isLed && product.subcategory === "Headlight LEDs" && product.specifications?.Type !== "Motorcycle headlight";
  // The shop has not said that the M8 Pro and Blaze 2000 kits are Canbus error-free, so their pages do not claim it.
  const isCanbusKit =
    isHeadlightKit && product.slug !== "m8-pro-led-headlight" && product.slug !== "blaze-2000-led-headlight";
  const isPoshish = !!product.isSeatCover || product.category === "seat-covers";
  const variantLabel = product.isSeatCover
    ? `${selectedQuality.label} | ${carSizeLabel} | ${selectedColor.color}`
    : selectedVariant;

  const whatsappUrl = createSingleProductWhatsAppUrl(
    product,
    quantity,
    product.isSeatCover ? `${selectedQuality.label} Grade | ${carSizeLabel} | ${selectedColor.color} Color` : selectedVariant,
    selectedVehicle,
    baseUnitPrice,
    product.isSeatCover
      ? {
          quality: `${selectedQuality.label} (${selectedQuality.description})`,
          color: selectedColor.color,
          colorSurcharge: selectedColor.surcharge,
          carSize: carSizeLabel,
        }
      : undefined,
    fitment
  );

  // SUV / 4x4 poshish: a quote request, not an order, so the message carries no price or total.
  const suvVehicleStr =
    selectedVehicle && selectedVehicle.make
      ? `${selectedVehicle.make} ${selectedVehicle.model} ${selectedVehicle.year || ""}`.trim()
      : "Not specified";
  const suvWhatsAppUrl = `https://wa.me/${BUSINESS_CONFIG.whatsappRaw}?text=${encodeURIComponent(
    `Assalam-o-Alaikum ${BUSINESS_CONFIG.name},\n\nI want a price for:\n*Product:* ${product.name}\n*Quality Grade:* ${selectedQuality.label} (${selectedQuality.description})\n*Selected Color:* ${selectedColor.color}\n*Car Size:* SUV / 4x4 (price to confirm)\n*Vehicle:* ${suvVehicleStr}\n*Quantity:* ${quantity}\n\nPlease share the price and availability.\n\nThank you.`
  )}`;

  /** Stops an order that needs a socket and has none: shows the prompt at the socket choices. */
  const askForSocket = (): boolean => {
    if (!socketMissing) return false;
    setSocketPrompt(true);
    const el = socketRef.current;
    if (el) {
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
      el.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
    }
    return true;
  };

  const handleAddToCart = () => {
    if (suvQuote) return; // no price to put in the cart; the buttons are not shown for SUV / 4x4
    if (askForSocket()) return;
    addToCart(product, quantity, variantLabel, baseUnitPrice, fitment);
    openCart();
  };

  const handleOrderNow = () => {
    if (askForSocket()) return;
    setCodOpen(true);
  };

  // Gallery: first photo, then the video (when there is one), then the rest.
  const imageCount = product.images.length;
  const hasVideo = !!product.video;
  type GallerySlide = { kind: "image"; img: string; imgIdx: number } | { kind: "video" };
  const gallerySlides: GallerySlide[] = [];
  product.images.forEach((img, imgIdx) => {
    gallerySlides.push({ kind: "image", img, imgIdx });
    if (imgIdx === 0 && hasVideo) gallerySlides.push({ kind: "video" });
  });
  const slideCount = gallerySlides.length;
  const activeSlide = gallerySlides[activeImageIndex];
  const onVideoSlide = !!activeSlide && activeSlide.kind === "video";
  // The video is not downloaded with the page (preload="none", no autoplay; one file is 8 MB):
  // it starts when the visitor taps its thumbnail or presses play, and pauses on another slide.
  // The tap is remembered for a moment (videoAskedAt): the scroll to the slide is animated, and
  // while it runs onTrackScroll makes the old photo the active slide again, which pauses the
  // video. So it is started again when the video slide becomes the active one. A visitor who
  // only swipes onto the slide never tapped the thumbnail: poster and play control, no download.
  const videoRef = useRef<HTMLVideoElement>(null);
  const videoAskedAt = useRef(0);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!onVideoSlide) video.pause();
    else if (Date.now() - videoAskedAt.current < VIDEO_ASK_MS) video.play()?.catch(() => {});
  }, [onVideoSlide]);

  // The main photo is a scroll-snap track: swipe on phones, arrows from 1024.
  const trackRef = useRef<HTMLDivElement>(null);
  const goTo = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    const n = (i + slideCount) % slideCount;
    el.scrollTo({ left: n * el.clientWidth });
    setActiveImageIndex(n);
  };
  const onTrackScroll = () => {
    const el = trackRef.current;
    if (!el || !el.clientWidth) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== activeImageIndex && i >= 0 && i < slideCount) setActiveImageIndex(i);
  };

  // Fullscreen zoom viewer: click the photo to zoom at that point, move to
  // pan, click again to fit; arrows / keyboard switch photos, Esc closes.
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  // The original file (about 1 MB) is asked for only when the visitor zooms: this is the photo it was
  // asked for, and whether it has arrived. Until then the fitted copy is shown, also when zoomed.
  const [zoomSrcIndex, setZoomSrcIndex] = useState<number | null>(null);
  const [zoomSharp, setZoomSharp] = useState(false);
  const openLightbox = (imgIdx: number) => {
    setLightboxIndex(imgIdx);
    setLightboxZoomed(false);
    setZoomSrcIndex(null);
    setZoomSharp(false);
    setLightboxOpen(true);
  };
  const [zoomPan, setZoomPan] = useState({ x: 50, y: 50 });
  const fittedImgRef = useRef<HTMLImageElement | null>(null);

  const closeLightbox = () => {
    setLightboxOpen(false);
    setLightboxZoomed(false);
    setZoomSrcIndex(null);
    setZoomSharp(false);
  };

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") {
        setLightboxZoomed(false);
        setZoomSrcIndex(null);
        setZoomSharp(false);
        setLightboxIndex((i) => (i + 1) % imageCount);
      }
      if (e.key === "ArrowLeft") {
        setLightboxZoomed(false);
        setZoomSrcIndex(null);
        setZoomSharp(false);
        setLightboxIndex((i) => (i - 1 + imageCount) % imageCount);
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightboxOpen, imageCount]);

  // Buy column, desktop: sticky at 132px; when it is taller than the window
  // it sticks by its bottom edge instead, so nothing in it is ever out of reach.
  const buyRef = useRef<HTMLDivElement>(null);
  const [buyTop, setBuyTop] = useState<number | undefined>(undefined);
  const measureBuy = useCallback(() => {
    const el = buyRef.current;
    if (!el) return;
    if (!window.matchMedia("(min-width: 1024px)").matches) {
      setBuyTop(undefined);
      return;
    }
    setBuyTop(Math.min(132, window.innerHeight - el.offsetHeight - 16));
  }, []);
  useEffect(() => {
    measureBuy();
    const el = buyRef.current;
    const ro = el && typeof ResizeObserver !== "undefined" ? new ResizeObserver(measureBuy) : null;
    if (el && ro) ro.observe(el);
    window.addEventListener("resize", measureBuy);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measureBuy);
    };
  }, [measureBuy]);

  // Phone sticky buy bar: appears once the main buy buttons have scrolled
  // up out of view; steps aside at the footer and under the zoom viewer.
  const actsRef = useRef<HTMLDivElement>(null);
  const [actsGone, setActsGone] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);
  useEffect(() => {
    const el = actsRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) =>
      setActsGone(!entry.isIntersecting && entry.boundingClientRect.bottom < 0)
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;
    const obs = new IntersectionObserver(([entry]) => setFooterVisible(entry.isIntersecting), { threshold: 0.05 });
    obs.observe(footer);
    return () => obs.disconnect();
  }, []);
  const barVisible = actsGone && !footerVisible && !lightboxOpen;

  // While the bar shows, the floating WhatsApp button lifts above it
  // (showroom.css reads this body class).
  useEffect(() => {
    document.body.classList.toggle("ha-stickybar-visible", barVisible);
    return () => document.body.classList.remove("ha-stickybar-visible");
  }, [barVisible]);

  // Breadcrumb: the collection page this product is on, when there is one. The visible
  // breadcrumb and the BreadcrumbList JSON-LD below are built from these same names and
  // URLs, so they always match (SEO audit 8 Dec 2026, HA-06). The name is the collection
  // page's own short name (CollectionPage.name, also its BreadcrumbList name), not the old
  // COLLECTIONS_LIST name: merged pages ("Low Beam" -> LED Headlights) keep one name.
  const inCollection = (id: string) => (COLLECTION_PRODUCT_SLUGS[id] ?? []).includes(product.slug);
  const collectionPage = COLLECTIONS_LIST.filter((c) => inCollection(c.id))
    .map((c) => collectionSlugForId(c.id))
    .map((s) => (s ? getCollectionPage(s) : undefined))
    .find((p) => p !== undefined);
  const oldCollection = collectionPage ? undefined : COLLECTIONS_LIST.find((c) => inCollection(c.id));
  const collectionCrumb = collectionPage
    ? { name: collectionPage.name, href: collectionPage.path }
    : oldCollection
      ? { name: oldCollection.name, href: categoryHref(oldCollection.id) }
      : undefined;
  const collectionUrl = collectionCrumb?.href;
  // The other collection pages that show this product (28 Dec 2026): the LIU HJG brand page, the
  // budget LED headlights page. The breadcrumb names one page only; these get a line of links
  // under the description, so each of those pages is reached from its own products.
  const alsoOnPages = COLLECTION_PAGES.filter(
    (p) => p.path !== collectionUrl && p.products.some((x) => x.slug === product.slug)
  );
  const catLabel = product.subcategory || product.category.replace(/-/g, " ");
  const specEntries = Object.entries(product.specifications || {}).filter(([, v]) => v);

  // Related products (SEO audit 8 Dec 2026, HA-08). Order: this product's relatedSlugs,
  // products that list this one in theirs, then the rest of its collection(s), then its
  // category. Each collection / category list starts right AFTER this product and wraps
  // around, so every product is linked from its neighbours (before, every LED page showed
  // the first four headlight kits in the data and relatedSlugs never showed).
  const liveProducts = PRODUCTS_DATA.filter((p) => !p.hidden);
  const startAfterThis = (list: typeof PRODUCTS_DATA) => {
    const i = list.findIndex((p) => p.slug === product.slug);
    return i < 0 ? list : [...list.slice(i + 1), ...list.slice(0, i)];
  };
  const myCollectionIds = COLLECTIONS_LIST.filter((c) => (COLLECTION_PRODUCT_SLUGS[c.id] ?? []).includes(product.slug)).map(
    (c) => c.id
  );
  const relatedCandidates = [
    ...(product.relatedSlugs ?? []).map((s) => liveProducts.find((p) => p.slug === s)),
    ...liveProducts.filter((p) => p.relatedSlugs?.includes(product.slug)),
    ...startAfterThis(
      liveProducts.filter((p) => myCollectionIds.some((id) => (COLLECTION_PRODUCT_SLUGS[id] ?? []).includes(p.slug)))
    ),
    ...startAfterThis(liveProducts.filter((p) => p.category === product.category)),
  ];
  const relatedProducts: typeof PRODUCTS_DATA = [];
  for (const p of relatedCandidates) {
    if (relatedProducts.length === 4) break;
    if (!p || p.slug === product.slug || relatedProducts.some((r) => r.slug === p.slug)) continue;
    relatedProducts.push(p);
  }

  const absUrl = (src: string) =>
    src.startsWith("http") ? src : `${BUSINESS_CONFIG.meta.siteUrl}${src.startsWith("/") ? src : `/${src}`}`;
  // Site-relative href -> absolute URL with the trailing slash Next adds ("/shop?category=x" -> ".../shop/?category=x").
  const absHref = (href: string) => {
    const [path, query] = href.split("?");
    return `${BUSINESS_CONFIG.meta.siteUrl}${path.endsWith("/") ? path : `${path}/`}${query ? `?${query}` : ""}`;
  };

  // Brand (SEO audit 8 Dec 2026, HA-16): only a real brand. The product's own brand from the data;
  // poshish is made in the shop's own workshop, so it carries the shop's short name (the same
  // name the 6 own-label products use and the label above the title shows). Unbranded
  // third-party goods get no brand rather than the shop's name.
  const jsonLdBrand = product.brand || (isPoshish ? BUSINESS_CONFIG.shortName : undefined);
  // Poshish (HA-16): two real prices per set, hatchback and sedan, so an AggregateOffer from the
  // grade's own prices, not the configurator's current choice. SUV / 4x4 has no price (WhatsApp quote).
  const poshGrade = product.isSeatCover ? poshishGradeFor(product.slug) : undefined;
  const offerPrice = poshGrade
    ? {
        "@type": "AggregateOffer",
        "lowPrice": Math.min(poshGrade.hatchbackPrice, poshGrade.sedanPrice),
        "highPrice": Math.max(poshGrade.hatchbackPrice, poshGrade.sedanPrice),
        "offerCount": 2,
      }
    : { "@type": "Offer", "price": baseUnitPrice };
  // Delivery rule (owner, 22 Dec 2026: free from Rs 3,000, otherwise Rs 250), applied to the lowest price on offer.
  const shippingBasePrice = poshGrade ? Math.min(poshGrade.hatchbackPrice, poshGrade.sedanPrice) : baseUnitPrice;

  // "Share with a friend" line: the price as this page shows it. Poshish has two prices per
  // set, so "from" the lower one.
  const sharePrice = poshGrade
    ? `from Rs ${fmt(Math.min(poshGrade.hatchbackPrice, poshGrade.sedanPrice))}`
    : `Rs ${fmt(baseUnitPrice)}`;

  // Product JSON-LD Structured Data (absolute image URLs, SKU, Seller & PK Shipping)
  const productJsonLd = {
    "@context": "https://schema.org/",
    "@type": "Product",
    "name": product.name,
    // The shop's own catalogue number (shown as the #NN plate on the photo) is a SKU, not a
    // manufacturer part number, so no mpn (HA-16).
    "sku": product.productNumber ? `HA-${String(product.productNumber).padStart(3, "0")}` : product.slug,
    "category": product.subcategory || product.category.replace(/-/g, " "),
    "image": product.images.map(absUrl),
    "description": product.shortDescription,
    ...(jsonLdBrand ? { "brand": { "@type": "Brand", "name": jsonLdBrand } } : {}),
    "offers": {
      ...offerPrice,
      "url": `${BUSINESS_CONFIG.meta.siteUrl}/product/${product.slug}/`,
      "priceCurrency": "PKR",
      "priceValidUntil": "2027-12-31",
      "availability": product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      "itemCondition": "https://schema.org/NewCondition",
      "seller": {
        "@id": `${BUSINESS_CONFIG.meta.siteUrl}/#entity`,
      },
      "shippingDetails": {
        "@type": "OfferShippingDetails",
        "shippingRate": {
          "@type": "MonetaryAmount",
          "value": deliveryFeeFor(shippingBasePrice),
          "currency": "PKR",
        },
        "shippingDestination": {
          "@type": "DefinedRegion",
          "addressCountry": "PK",
        },
        "deliveryTime": {
          "@type": "ShippingDeliveryTime",
          // Poshish is made to order: 3 to 5 days before it can be sent (it stays "in stock").
          "handlingTime": isPoshish
            ? { "@type": "QuantitativeValue", "minValue": POSHISH_READY_DAYS.min, "maxValue": POSHISH_READY_DAYS.max, "unitCode": "DAY" }
            : { "@type": "QuantitativeValue", "minValue": 0, "maxValue": 1, "unitCode": "DAY" },
          "transitTime": { "@type": "QuantitativeValue", "minValue": 1, "maxValue": 4, "unitCode": "DAY" },
        },
      },
      // The same rule as the visible "Return policy" list: no returns for made-to-order
      // poshish, a 7-day window for everything else.
      "hasMerchantReturnPolicy": isPoshish
        ? {
            "@type": "MerchantReturnPolicy",
            "applicableCountry": "PK",
            "returnPolicyCategory": "https://schema.org/MerchantReturnNotPermitted",
          }
        : {
            "@type": "MerchantReturnPolicy",
            "applicableCountry": "PK",
            "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
            "merchantReturnDays": RETURN_DAYS,
            "returnMethod": "https://schema.org/ReturnByMail",
            // The customer pays the return shipping (RETURN_POINTS). ReturnShippingFees would mean
            // the shop charges a fee and needs its amount (Google's return policy guide).
            "returnFees": "https://schema.org/ReturnFeesCustomerResponsibility",
          },
    },
    // Only published when the product has real reviews; a 0-review rating is invalid markup.
    ...(product.reviewCount > 0
      ? {
          "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": product.rating,
            "reviewCount": product.reviewCount,
          },
        }
      : {}),
  };

  // One list for the visible breadcrumb and its JSON-LD: Home / Shop / <Collection> / Product.
  const crumbs: { name: string; href: string }[] = [
    { name: "Home", href: "/" },
    { name: "Shop", href: "/shop" },
    ...(collectionCrumb ? [collectionCrumb] : []),
    { name: product.name, href: `/product/${product.slug}/` },
  ];
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": crumbs.map((c, i) => ({
      "@type": "ListItem",
      "position": i + 1,
      "name": c.name,
      "item": absHref(c.href),
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <div className="ns-page">
        {/* Breadcrumb on black */}
        <nav className="ns-crumbbar" aria-label="Breadcrumb">
          <div className="ns-wrap">
            <ol className="ns-crumbs">
              {crumbs.map((c, i) =>
                i === crumbs.length - 1 ? (
                  <li key={c.href}><span aria-current="page">{c.name}</span></li>
                ) : (
                  <React.Fragment key={c.href}>
                    <li><Link href={c.href}>{c.name}</Link></li>
                    <li aria-hidden="true">/</li>
                  </React.Fragment>
                )
              )}
            </ol>
          </div>
        </nav>

        <section className="ns-well" aria-label={product.name}>
          <div className="ns-wrap">
            <div className="ns-pdp">
              {/* Gallery */}
              <div className="ns-pdp__gal">
                <div className="ns-gal__main">
                  <div className="ns-gal__track" ref={trackRef} onScroll={onTrackScroll} aria-roledescription="carousel" aria-label={`${product.name} photos`}>
                    {gallerySlides.map((slide, sIdx) =>
                      slide.kind === "video" ? (
                        <div key={sIdx} className="ns-gal__slide" aria-label={`Video ${sIdx + 1} of ${slideCount}`}>
                          <video ref={videoRef} src={product.video} poster={product.images[0]} preload="none" muted loop playsInline controls />
                        </div>
                      ) : (
                        <div key={sIdx} className="ns-gal__slide" aria-label={`Photo ${sIdx + 1} of ${slideCount}`}>
                          <Image
                            src={slide.img}
                            alt={slide.imgIdx === 0 ? product.name : `${product.name} photo ${slide.imgIdx + 1}`}
                            fill
                            priority={slide.imgIdx === 0}
                            sizes="(max-width: 1023px) 100vw, 56vw"
                            onClick={() => openLightbox(slide.imgIdx)}
                          />
                          {hasVideo && sIdx === 0 && <span className="ns-gal__name">{product.name}</span>}
                        </div>
                      )
                    )}
                  </div>

                  {(typeof product.productNumber === "number" || discountPercent > 0) && (
                    <div className="ns-gal__badges">
                      {typeof product.productNumber === "number" && (
                        <span className="ns-plate-no">#{String(product.productNumber).padStart(2, "0")}</span>
                      )}
                      {discountPercent > 0 && <span className="ns-off">-{discountPercent}%</span>}
                    </div>
                  )}

                  {!onVideoSlide && (
                    <button
                      type="button"
                      className="ns-gal__zoom"
                      onClick={() => openLightbox(activeSlide && activeSlide.kind === "image" ? activeSlide.imgIdx : 0)}
                      aria-label="View photo full screen"
                    >
                      <span>
                        <Maximize2 className="ns-i" aria-hidden="true" />
                      </span>
                    </button>
                  )}

                  {slideCount > 1 && (
                    <>
                      <button type="button" className="ns-gal__nav ns-gal__nav--prev" onClick={() => goTo(activeImageIndex - 1)} aria-label="Previous photo">
                        <ChevronLeft className="ns-i" aria-hidden="true" />
                      </button>
                      <button type="button" className="ns-gal__nav ns-gal__nav--next" onClick={() => goTo(activeImageIndex + 1)} aria-label="Next photo">
                        <ChevronRight className="ns-i" aria-hidden="true" />
                      </button>
                    </>
                  )}
                </div>

                {slideCount > 1 && (
                  <div className="ns-thumbs">
                    {gallerySlides.map((slide, sIdx) => (
                      <button
                        key={sIdx}
                        type="button"
                        className={`ns-thumb${activeImageIndex === sIdx ? " is-on" : ""}`}
                        onClick={() => {
                          // Before goTo: the effect that starts the video reads it.
                          videoAskedAt.current = slide.kind === "video" ? Date.now() : 0;
                          goTo(sIdx);
                          if (slide.kind === "video") videoRef.current?.play()?.catch(() => {});
                        }}
                        aria-label={slide.kind === "video" ? "Show video" : `Show photo ${sIdx + 1}`}
                        aria-current={activeImageIndex === sIdx ? "true" : undefined}
                      >
                        <Image
                          src={slide.kind === "video" ? product.images[1] || product.images[0] : slide.img}
                          alt=""
                          fill
                          sizes="64px"
                        />
                        {slide.kind === "video" && (
                          <span className="ns-thumb__play">
                            <Play className="ns-i ns-i--f" aria-hidden="true" />
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Buy column */}
              <div className="ns-pdp__buy" ref={buyRef} style={buyTop !== undefined ? { top: buyTop } : undefined}>
                <div className="ns-pdp__head">
                  {/* Same brand as the Product JSON-LD: none for unbranded third-party goods. */}
                  <p className="ns-cat">
                    {jsonLdBrand ? `${jsonLdBrand} · ${catLabel}` : catLabel}
                  </p>
                  <h1 className="ns-pdp__title">{product.name}</h1>
                  {product.reviewCount > 0 && (
                    <p className="ns-rating" aria-label={`Rated ${product.rating.toFixed(1)} out of 5 from ${product.reviewCount} reviews`}>
                      <span className="ns-rating__stars" aria-hidden="true">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <Star key={i} className={i <= Math.round(product.rating) ? undefined : "is-off"} />
                        ))}
                      </span>
                      <span aria-hidden="true">
                        {product.rating.toFixed(1)} ({product.reviewCount} {product.reviewCount === 1 ? "review" : "reviews"})
                      </span>
                    </p>
                  )}
                </div>

                <div className="ns-pdp__price">
                  <p className="ns-price">
                    {suvQuote ? (
                      // No SUV price exists; never show the sedan number here.
                      <span className="ns-price__now uppercase">Price on WhatsApp</span>
                    ) : (
                      <>
                        <span className="ns-price__rs">Rs</span>
                        <span className="ns-price__now">{fmt(baseUnitPrice)}</span>
                      </>
                    )}
                    {oldPrice > 0 && <s className="ns-price__was">Rs {fmt(oldPrice)}</s>}
                    {discountPercent > 0 && <span className="ns-off">-{discountPercent}%</span>}
                  </p>
                  {/* The charge for this product at the chosen quantity (free from Rs 3,000). */}
                  <p className="ns-cod">{codLine(baseUnitPrice * quantity)}</p>
                  {deliveryFeeFor(baseUnitPrice * quantity) > 0 && <p className="ns-pdp__note">{FREE_DELIVERY_NOTE}.</p>}
                  {product.isSeatCover &&
                    (suvQuote ? (
                      <p className="ns-pdp__note">
                        SUV and 4x4 sets are priced for your model on WhatsApp. Per set: Rs{" "}
                        {fmt(selectedQuality.hatchbackPrice)} hatchback · Rs {fmt(selectedQuality.sedanPrice)} sedan.
                      </p>
                    ) : (
                      <p className="ns-pdp__note">
                        Per set, for a {carSizeLabel.toLowerCase()}. Rs {fmt(selectedQuality.hatchbackPrice)} hatchback · Rs{" "}
                        {fmt(selectedQuality.sedanPrice)} sedan. SUV or 4x4: price on WhatsApp.
                      </p>
                    ))}
                  {isPoshish && <p className="ns-pdp__note">{POSHISH_MADE_TO_ORDER}</p>}
                </div>

                {/* Seat cover configurator: material grade + colour */}
                {product.isSeatCover && (
                  <>
                    <div className="ns-pdp__opt">
                      <span className="ns-label" id="grade-lbl">
                        Material grade <b>{selectedQuality.description}</b>
                      </span>
                      <div className="ns-grades" role="radiogroup" aria-labelledby="grade-lbl">
                        {SEAT_COVER_QUALITIES.map((grade) => (
                          <button
                            key={grade.id}
                            type="button"
                            role="radio"
                            aria-checked={selectedQuality.id === grade.id}
                            className={`ns-radio ns-grade${selectedQuality.id === grade.id ? " is-on" : ""}`}
                            onClick={() => {
                              // Each grade is its own product: open that grade's page, so the
                              // order always carries the matching product name, id and price.
                              if (grade.productSlug !== product.slug) router.push(`/product/${grade.productSlug}/`);
                              else setSelectedQuality(grade);
                            }}
                          >
                            <b>{grade.label}</b>
                            <small>{grade.description}</small>
                            {suvQuote ? (
                              <span className="uppercase">Price on WhatsApp</span>
                            ) : (
                              <span>Rs {fmt(poshishPrice(grade, pricedSize))}</span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="ns-pdp__opt">
                      <span className="ns-label" id="size-lbl">
                        Car size <b>{carSizeLabel}</b>
                      </span>
                      <div className="ns-pdp__chips" role="radiogroup" aria-labelledby="size-lbl">
                        {POSHISH_CAR_SIZES.map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            role="radio"
                            aria-checked={carSize === s.id}
                            className="ns-opt"
                            title={s.examples}
                            onClick={() => setCarSize(s.id)}
                          >
                            {s.label} · {s.id === "suv" ? "price on WhatsApp" : `Rs ${fmt(poshishPrice(selectedQuality, s.id))}`}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="ns-pdp__opt">
                      <span className="ns-label" id="color-lbl">
                        Colour <b>{selectedColor.color}</b>
                      </span>
                      <div className="ns-pdp__chips" role="radiogroup" aria-labelledby="color-lbl">
                        {COVER_COLORS.map((c) => (
                          <button
                            key={c.color}
                            type="button"
                            role="radio"
                            aria-checked={selectedColor.color === c.color}
                            className="ns-opt"
                            onClick={() => setSelectedColor(c)}
                          >
                            <span className="ns-swatch" style={{ backgroundColor: c.hex }} aria-hidden="true" />
                            {c.color}
                            {c.surcharge > 0 && ` +${fmt(c.surcharge)}`}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="ns-breakdown">
                      <div>
                        <span>
                          Grade {selectedQuality.label}, {suvQuote ? carSizeLabel : carSizeLabel.toLowerCase()}
                        </span>
                        <b>{suvQuote ? "Price on WhatsApp" : `Rs ${fmt(poshishPrice(selectedQuality, pricedSize))}`}</b>
                      </div>
                      {selectedColor.surcharge > 0 && (
                        <div>
                          <span>Colour ({selectedColor.color})</span>
                          <b>+Rs {fmt(selectedColor.surcharge)}</b>
                        </div>
                      )}
                    </div>
                  </>
                )}

                {/* Variant chips (non seat covers) */}
                {!product.isSeatCover && product.variants && product.variants.length > 0 && (
                  <div className="ns-pdp__opt">
                    <span className="ns-label" id="variant-lbl">
                      {product.variants[0].name}
                    </span>
                    <div className="ns-pdp__chips" role="radiogroup" aria-labelledby="variant-lbl">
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

                {/* Beam position + socket (headlight-socket products) */}
                {hasSockets && (
                  <>
                    <div className="ns-pdp__opt">
                      <span className="ns-label" id="beam-lbl">
                        Beam position
                      </span>
                      <div className="ns-pdp__chips" role="group" aria-labelledby="beam-lbl">
                        {["Low Beam", "High Beam", "Fog"].map((beam) => (
                          <button
                            key={beam}
                            type="button"
                            className="ns-opt"
                            aria-pressed={selectedBeam === beam}
                            onClick={() => setSelectedBeam((b) => (b === beam ? "" : beam))}
                          >
                            {beam}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="ns-pdp__opt" ref={socketRef}>
                      <span className="ns-label" id="socket-lbl">
                        {socketOptions.length > 1 ? "Socket (choose one)" : "Socket"}
                      </span>
                      <div
                        className="ns-pdp__chips"
                        role="radiogroup"
                        aria-labelledby="socket-lbl"
                        aria-describedby={socketPrompt && socketMissing ? "socket-err" : undefined}
                      >
                        {socketOptions.map((sk) => (
                          <button
                            key={sk}
                            type="button"
                            role="radio"
                            aria-checked={selectedSocket === sk}
                            className="ns-opt"
                            onClick={() => {
                              setSelectedSocket(sk);
                              setSocketPrompt(false);
                            }}
                          >
                            {sk}
                          </button>
                        ))}
                      </div>
                      {socketPrompt && socketMissing && (
                        <p className="ns-error" id="socket-err" role="alert">
                          Choose the socket your car uses to continue. Not sure? Check &quot;Fits your car?&quot; on this page.
                        </p>
                      )}
                    </div>
                  </>
                )}

                <div className="ns-pdp__qty">
                  <span className="ns-label" id="qty-lbl">
                    Quantity
                  </span>
                  <div className="ns-stepper" role="group" aria-labelledby="qty-lbl">
                    <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={quantity <= 1} aria-label="Decrease quantity">
                      <Minus className="ns-i" aria-hidden="true" />
                    </button>
                    <output aria-live="polite">{quantity}</output>
                    <button type="button" onClick={() => setQuantity((q) => Math.min(99, q + 1))} disabled={quantity >= 99} aria-label="Increase quantity">
                      <Plus className="ns-i" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="ns-pdp__acts" ref={actsRef}>
                  {suvQuote ? (
                    // SUV / 4x4 poshish: no Order now / Add to cart (no price), one full-width quote
                    // button. whiteSpace lets the long label wrap on 320px phones instead of clipping.
                    <a
                      className="ns-btn ns-btn--wa col-span-full"
                      style={{ whiteSpace: "normal", textAlign: "center" }}
                      href={suvWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <WhatsAppIcon className="ns-i ns-i--f" />
                      Get SUV / 4x4 price on WhatsApp
                    </a>
                  ) : (
                    <>
                      <button type="button" className="ns-btn ns-btn--primary ns-btn--tail ns-btn--lg" onClick={handleOrderNow}>
                        Order now
                        <ArrowRight className="ns-i" aria-hidden="true" />
                      </button>
                      <button type="button" className="ns-btn ns-btn--ink" onClick={handleAddToCart}>
                        <ShoppingBag className="ns-i" aria-hidden="true" />
                        Add to cart
                      </button>
                      <a className="ns-btn ns-btn--wa" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                        <WhatsAppIcon className="ns-i ns-i--f" />
                        WhatsApp
                      </a>
                    </>
                  )}
                </div>

                {/* Share with a friend: no phone number in this link, it is not an order to the shop */}
                <ShareLine
                  text={`${product.name}, ${sharePrice}`}
                  url={`${BUSINESS_CONFIG.meta.siteUrl}/product/${product.slug}/`}
                />

                {/* Assurance: the approved LED facts (canbus + free fitting/calibration only on
                    headlight kits); poshish shows its own warranty from the product data (owner
                    approved the 5-year poshish warranty, 2026-12-07) */}
                <ul className="ns-assure">
                  {isPoshish && product.warranty && (
                    <li>
                      <ShieldCheck className="ns-i" aria-hidden="true" />
                      {product.warranty}
                    </li>
                  )}
                  {isLed && product.warranty && (
                    <li>
                      <ShieldCheck className="ns-i" aria-hidden="true" />
                      {product.warranty}
                    </li>
                  )}
                  {isLed && !product.warranty && (
                    <li>
                      <ShieldCheck className="ns-i" aria-hidden="true" />
                      No warranty on this product
                    </li>
                  )}
                  {isHeadlightKit ? (
                    <>
                      <li>
                        <Plug className="ns-i" aria-hidden="true" />
                        {isCanbusKit ? "Canbus error-free, plug & play" : "Plug & play"}
                      </li>
                      <li>
                        <Wrench className="ns-i" aria-hidden="true" />
                        Free fitting and beam calibration at the {BUSINESS_CONFIG.address.area} workshop
                      </li>
                    </>
                  ) : (
                    <li>
                      <Wrench className="ns-i" aria-hidden="true" />
                      Fitting available at our shop: {BUSINESS_CONFIG.address.full}
                    </li>
                  )}
                </ul>
              </div>

              {/* Details: fitment, description, highlights, specs, policies, reviews */}
              <div className="ns-pdp__info">
                <ProductFitmentVerifier product={product} />

                <div>
                  <h2 className="ns-grp-hd">Description</h2>
                  <DescriptionBlock text={product.description} />
                  {alsoOnPages.length > 0 && (
                    <p className="ns-desc mt-3">
                      See also:{" "}
                      {alsoOnPages.map((p, i) => (
                        <React.Fragment key={p.slug}>
                          {i > 0 && ", "}
                          <Link href={p.path} className="font-semibold text-ink underline underline-offset-[3px] hover:text-price">
                            {p.name}
                          </Link>
                        </React.Fragment>
                      ))}
                    </p>
                  )}
                </div>

                {product.features.length > 0 && (
                  <div>
                    <h2 className="ns-grp-hd">Highlights</h2>
                    <div className="ns-desc">
                      <ul>
                        {product.features.map((feat, i) => (
                          <li key={i}>{feat}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {specEntries.length > 0 && (
                  <div>
                    <h2 className="ns-grp-hd">Specifications</h2>
                    <dl className="ns-table">
                      {specEntries.map(([k, v]) => (
                        <div key={k} className="ns-table__row">
                          <dt>{k}</dt>
                          <dd>{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}

                <div className="ns-acc">
                  {!isPoshish && !(isLed && !product.warranty) && (
                    <PolicyAccordion
                      id="pol-warranty"
                      title="Warranty policy"
                      open={openAccordion === "warranty"}
                      onToggle={() => setOpenAccordion((a) => (a === "warranty" ? null : "warranty"))}
                    >
                      <ol>
                        {WARRANTY_POINTS.map((point, i) => (
                          <li key={i}>{point}</li>
                        ))}
                      </ol>
                    </PolicyAccordion>
                  )}
                  <PolicyAccordion
                    id="pol-returns"
                    title="Return policy"
                    open={openAccordion === "returns"}
                    onToggle={() => setOpenAccordion((a) => (a === "returns" ? null : "returns"))}
                  >
                    <div className="ns-desc">
                      <ul>
                        {(isPoshish ? RETURN_POINTS_POSHISH : RETURN_POINTS).map((point, i) => (
                          <li key={i}>{point}</li>
                        ))}
                      </ul>
                    </div>
                  </PolicyAccordion>
                </div>

                {/* Reviews: a product rating only when real, readable reviews exist (none today:
                    owner, 25 Dec 2026). The line under it is the SHOP's rating on Google, with a
                    link to the reviews; new reviews go to the shop on WhatsApp */}
                <div>
                  <h2 className="ns-grp-hd">Reviews</h2>
                  <div className="ns-review">
                    <p className="ns-fnote">
                      {product.reviewCount > 0
                        ? `${product.reviewCount} ${product.reviewCount === 1 ? "review" : "reviews"}, ${product.rating.toFixed(1)} out of 5.`
                        : "No reviews for this product yet."}
                    </p>
                    <GoogleRating />
                    <div>
                      <button type="button" className="ns-btn ns-btn--ghost ns-btn--sm" aria-expanded={reviewOpen} onClick={() => setReviewOpen((o) => !o)}>
                        Write a review
                      </button>
                    </div>
                    {reviewOpen && (
                      <div className="ns-card grid gap-3 p-4">
                        <div className="ns-review__stars" role="radiogroup" aria-label="Your rating">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <button
                              key={n}
                              type="button"
                              role="radio"
                              aria-checked={reviewRating === n}
                              className={reviewRating >= n ? "is-on" : undefined}
                              onClick={() => setReviewRating(n)}
                              aria-label={`${n} star${n === 1 ? "" : "s"}`}
                            >
                              <Star aria-hidden="true" />
                            </button>
                          ))}
                        </div>
                        <div className="ns-field">
                          <label htmlFor="rv-name">Your name</label>
                          <input id="rv-name" className="ns-input" type="text" value={reviewName} onChange={(e) => setReviewName(e.target.value)} />
                        </div>
                        <div className="ns-field">
                          <label htmlFor="rv-text">Your review</label>
                          <textarea
                            id="rv-text"
                            className="ns-textarea"
                            value={reviewText}
                            onChange={(e) => setReviewText(e.target.value)}
                            placeholder="Brightness, fitting, quality..."
                            rows={3}
                          />
                        </div>
                        <a
                          className="ns-btn ns-btn--wa"
                          href={reviewWhatsAppUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-disabled={!reviewText.trim()}
                        >
                          <WhatsAppIcon className="ns-i ns-i--f" />
                          Send review on WhatsApp
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Related products + recently viewed: second well, homepage card rail */}
        {(relatedProducts.length > 0 || recentProducts.length > 0) && (
          <section className="ns-well" aria-label="More products">
            <div className="ns-wrap">
              {relatedProducts.length > 0 && (
                <div>
                  <header className="ns-sec-hd">
                    <div>
                      <p className="ns-eyebrow">
                        <i className="ns-slashes" aria-hidden="true" />
                        {catLabel}
                      </p>
                      <h2 className="ns-h2">
                        Related <em>Products</em>
                      </h2>
                      <i className="ns-drl" aria-hidden="true" />
                    </div>
                    <Link className="ns-more" href={collectionUrl ?? "/shop"}>
                      View all <ArrowRight className="ns-i" aria-hidden="true" />
                    </Link>
                  </header>
                  <div className="ns-cards ns-cards--fill">
                    {relatedProducts.map((rel) => (
                      <ProductCard key={rel.id} product={rel} />
                    ))}
                  </div>
                </div>
              )}
              {recentProducts.length > 0 && (
                <div className={relatedProducts.length > 0 ? "ns-rail2" : undefined}>
                  <header className="ns-sec-hd">
                    <div>
                      <h2 className="ns-h2">
                        Recently <em>Viewed</em>
                      </h2>
                      <i className="ns-drl" aria-hidden="true" />
                    </div>
                  </header>
                  <div className="ns-cards ns-cards--fill">
                    {recentProducts.map((rel) => (
                      <ProductCard key={rel.id} product={rel} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

      </div>

        {/* Fullscreen zoom viewer */}
        {lightboxOpen && (
          <div className="fixed inset-0 z-[80] bg-white" role="dialog" aria-modal="true" aria-label={`${product.name} image viewer`}>
            <button
              type="button"
              onClick={closeLightbox}
              className="absolute right-4 top-4 z-20 grid h-11 w-11 place-items-center rounded-full border border-neutral-200 bg-white text-neutral-800 shadow-md"
              aria-label="Close image viewer"
            >
              <X className="ns-i" aria-hidden="true" />
            </button>

            <div
              className={`absolute inset-0 overflow-hidden ${lightboxZoomed ? "cursor-zoom-out" : "cursor-zoom-in"}`}
              onMouseMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setZoomPan({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
              }}
              onTouchMove={(e) => {
                const t = e.touches[0];
                if (!t) return;
                const r = e.currentTarget.getBoundingClientRect();
                setZoomPan({ x: ((t.clientX - r.left) / r.width) * 100, y: ((t.clientY - r.top) / r.height) * 100 });
              }}
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                // Click on the photo itself or on the white margin? (object-contain, centred)
                const img = fittedImgRef.current;
                let onPhoto = true;
                if (img && img.naturalWidth > 0) {
                  const scale = Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight);
                  const cw = img.naturalWidth * scale;
                  const ch = img.naturalHeight * scale;
                  const cx = r.left + (r.width - cw) / 2;
                  const cy = r.top + (r.height - ch) / 2;
                  onPhoto = e.clientX >= cx && e.clientX <= cx + cw && e.clientY >= cy && e.clientY <= cy + ch;
                }
                if (!onPhoto) {
                  closeLightbox();
                  return;
                }
                if (!lightboxZoomed) {
                  setZoomPan({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
                  if (zoomSrcIndex !== lightboxIndex) {
                    setZoomSharp(false);
                    setZoomSrcIndex(lightboxIndex);
                  }
                }
                setLightboxZoomed((z) => !z);
              }}
            >
              {/* One box carries the zoom, so the fitted copy and the sharp file always move together. */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  transform: `scale(${lightboxZoomed ? 2 : 1})`,
                  transformOrigin: `${zoomPan.x}% ${zoomPan.y}%`,
                  transition: "transform 250ms ease",
                }}
              >
                <Image
                  ref={fittedImgRef}
                  src={product.images[lightboxIndex] || product.images[0]}
                  alt={product.name}
                  fill
                  className="object-contain pointer-events-none"
                  sizes="100vw"
                />
                {zoomSrcIndex === lightboxIndex && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={lightboxIndex}
                    src={product.images[lightboxIndex] || product.images[0]}
                    alt=""
                    aria-hidden="true"
                    onLoad={() => setZoomSharp(true)}
                    onError={() => setZoomSrcIndex(null)}
                    className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                    style={{ opacity: lightboxZoomed && zoomSharp ? 1 : 0, transition: "opacity 150ms ease" }}
                  />
                )}
              </div>
            </div>

            {imageCount > 1 && (
              <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-full border border-neutral-200 bg-white px-1 py-0.5 shadow-lg">
                <button
                  type="button"
                  onClick={() => {
                    setLightboxZoomed(false);
                    setZoomSrcIndex(null);
                    setZoomSharp(false);
                    setLightboxIndex((i) => (i - 1 + imageCount) % imageCount);
                  }}
                  className="grid h-11 w-11 place-items-center rounded-full text-neutral-800"
                  aria-label="Previous photo"
                >
                  <ChevronLeft className="ns-i" aria-hidden="true" />
                </button>
                <span className="min-w-[44px] text-center text-sm font-semibold text-neutral-800">
                  {lightboxIndex + 1} / {imageCount}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setLightboxZoomed(false);
                    setZoomSrcIndex(null);
                    setZoomSharp(false);
                    setLightboxIndex((i) => (i + 1) % imageCount);
                  }}
                  className="grid h-11 w-11 place-items-center rounded-full text-neutral-800"
                  aria-label="Next photo"
                >
                  <ChevronRight className="ns-i" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Phone sticky buy bar (above the bottom nav) */}
        <div className={`ns-buybar ns-buybar--phone${barVisible ? "" : " is-hidden"}`} aria-hidden={!barVisible}>
          {suvQuote ? (
            // SUV / 4x4 poshish: no price and no Order now, only the WhatsApp quote button.
            <a
              className="ns-btn ns-btn--wa ns-btn--sm flex-1"
              style={{ whiteSpace: "normal", textAlign: "center" }}
              href={suvWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={barVisible ? 0 : -1}
            >
              <WhatsAppIcon className="ns-i ns-i--f" />
              Get SUV / 4x4 price on WhatsApp
            </a>
          ) : (
            <>
              <p className="ns-price">
                <span className="ns-price__rs">Rs</span>
                <span className="ns-price__now">{fmt(baseUnitPrice)}</span>
              </p>
              <button type="button" className="ns-btn ns-btn--primary ns-btn--sm" onClick={handleOrderNow} tabIndex={barVisible ? 0 : -1}>
                Order now
              </button>
              <a
                className="ns-btn ns-btn--wa ns-btn--sm ns-btn--sq"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Order ${product.name} on WhatsApp`}
                tabIndex={barVisible ? 0 : -1}
              >
                <WhatsAppIcon className="ns-i ns-i--f" />
              </a>
            </>
          )}
        </div>

        {/* Quick COD order (Order now); never for SUV / 4x4 poshish, which has no price */}
        <QuickCodModal
          isOpen={codOpen && !suvQuote}
          onClose={() => setCodOpen(false)}
          items={[
            {
              id: product.id,
              name: product.name,
              image: product.images[0],
              quantity,
              price: baseUnitPrice,
              variant: variantLabel,
              beam: fitment?.beam,
              socket: fitment?.socket,
            },
          ]}
          totalPrice={baseUnitPrice * quantity}
        />
    </>
  );
}
