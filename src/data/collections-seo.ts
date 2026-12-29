import {
  ACTIVE_PRODUCTS_DATA,
  COLLECTION_PRODUCT_SLUGS,
  COVER_COLORS,
  LIU_HJG_MODELS,
  POSHISH_CAR_SIZES,
  SEAT_COVER_QUALITIES,
  type Product,
} from "@/data/products";
import { BUSINESS_CONFIG } from "@/config/business";
import { ogImage } from "@/config/seo";
import { POSHISH_MADE_TO_ORDER_PHRASE } from "@/utils/poshish";
import { extraPageName } from "@/config/navigation";
import {
  COLLECTION_SLUGS,
  collectionIdsForSlug,
  collectionPath,
  type CollectionSlug,
} from "@/app/collections/collection-urls";

/**
 * Copy for the static collection pages, /collections/<slug>/ (SEO audit 8 Dec 2026, HA-01,
 * HA-02 part 2). Every sentence comes from the site's own data: product names, prices,
 * specs and size lists from src/data/products.ts, and the shop facts from
 * src/config/business.ts. Prices, counts and car lists are computed, never typed in, so the
 * copy follows the catalogue. Do not add claims the data does not hold (delivery times or
 * fees, warranties beyond the product data, "best", ratings).
 *
 * Titles: "<what people search> Price in Pakistan | Hasnain Auto", 60 characters or less.
 * Seat covers, car covers and floor mats name Rawalpindi in the title (audit 26 Dec 2026: only
 * the home and contact titles named the shop's city).
 * Meta descriptions: 120-155 characters. Intro (lead + body): 150-300 words.
 * URLs and the old ?category= ids live in src/app/collections/collection-urls.ts.
 *
 * Two pages are built for what people search, not for a menu category (28 Dec 2026):
 * - /collections/liu-hjg-fog-lights/: the LIU HJG brand page. It shows the LIU HJG products and a
 *   table of every model in LIU_HJG_MODELS (products.ts). A model without a product page has no
 *   price here: its row has a WhatsApp link to ask for it.
 * - /collections/budget-led-headlights/: the car headlight kits under BUDGET_LED_MAX_PRICE, lowest
 *   price first, with each kit's own warranty line. "Cheap" and "best" are search words in the
 *   title and questions only; the text says "our lowest-priced kits" and never ranks a kit as the
 *   best. A kit with no `warranty` in the data is stated as "no warranty", as on its product page.
 */

/** Date the collection copy last changed (sitemap lastmod). Update it when you edit the copy. */
export const COLLECTIONS_COPY_UPDATED = "2026-12-29";

export interface CollectionFaq {
  q: string;
  /** May hold inline links, "[text](/path/)": render with textParts(), use plainText() for JSON-LD. */
  a: string;
}

/** A table cell: plain text, or a link. A site path ("/product/x/") or a full URL (WhatsApp). */
export type TableCell = string | { text: string; href: string; /** Read out instead of `text` when many links share one text. */ label?: string };

/** A small table under the intro (LIU HJG models, budget kits). The first cell of a row is its heading. */
export interface CollectionTable {
  title: string;
  /** For screen readers. */
  caption: string;
  columns: string[];
  rows: TableCell[][];
}

export interface CollectionPage {
  slug: CollectionSlug;
  path: string;
  /** Short name: breadcrumb, sibling links. */
  name: string;
  h1: string;
  /** H2 of the section under the products (intro body, FAQ lead-in). */
  aboutTitle: string;
  /** Full <title>, brand included. */
  title: string;
  description: string;
  /** First paragraph, shown in the title bar. */
  lead: string;
  /** The rest of the intro, shown under the products. May hold inline links, "[text](/path/)" (see textParts()). */
  body: string[];
  faqs: CollectionFaq[];
  products: Product[];
  minPrice: number;
  maxPrice: number;
  /** "Rs 650 to Rs 1,250", or one price when they are all the same. */
  priceRange: string;
  /** Link-preview picture: the 1200x630 copy of the first product's photo (ogImage in src/config/seo.ts). */
  image: { url: string; alt: string; width?: number; height?: number };
  /**
   * Replaces "<n> products · <price range>" under the H1 where the page lists more than its
   * product cards (LIU HJG: every model, although only some have a page and a price).
   */
  headMeta?: { count: number; noun: string; tail: string };
  table?: CollectionTable;
}

/* ------------------------------------------------------------------ helpers */

const TITLE_BRAND = " | Hasnain Auto";
const { address, openingHours, whatsapp } = BUSINESS_CONFIG;
const SHOP = `our shop in ${address.area}, ${address.city}`;
const SHOP_ADDRESS = address.full.replace(/, Pakistan$/, "");
/** "open every day, 10:00 AM – 8:00 PM" (reads inside brackets after the shop address). */
const HOURS = `open ${openingHours.days.toLowerCase()}, ${openingHours.hours}`;
const COD_LINE = "Cash on delivery is available across Pakistan by courier, and our dispatch team calls to confirm the order before dispatch.";

export const rs = (n: number) => `Rs ${n.toLocaleString("en-PK")}`;

/** "a", "a and b", "a, b and c". */
const listText = (items: readonly string[]) =>
  items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

const unique = <T,>(items: readonly T[]) => Array.from(new Set(items));

const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
/** 2 -> "two" (up to ten), then digits. */
const num = (n: number) => WORDS[n] ?? String(n);

/** Headlight sockets in the order people know them; anything else after, as found. */
const SOCKET_ORDER = ["H4", "H11", "9005", "9006"];
const socketRank = (s: string) => (SOCKET_ORDER.includes(s) ? SOCKET_ORDER.indexOf(s) : SOCKET_ORDER.length);

/** Joins the sentences that apply into one paragraph. */
const para = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(" ");

const poshishGrade = (p: Product) => (p.isSeatCover ? SEAT_COVER_QUALITIES.find((q) => q.productSlug === p.slug) : undefined);

/** The prices a buyer can pay for a product: both set prices for poshish, else the shelf price. */
const pricesOf = (p: Product): number[] => {
  const grade = poshishGrade(p);
  return grade ? [grade.hatchbackPrice, grade.sedanPrice] : [p.salePrice || p.price];
};
const priceText = (p: Product) => {
  const grade = poshishGrade(p);
  return grade ? `${rs(grade.hatchbackPrice)} (hatchback) or ${rs(grade.sedanPrice)} (sedan)` : rs(p.salePrice || p.price);
};

/** A car headlight kit priced under this is on the budget LED headlights page. */
export const BUDGET_LED_MAX_PRICE = 10000;

/** The lowest price a buyer can pay for a product. */
const lowestPrice = (p: Product) => Math.min(...pricesOf(p));

/**
 * Pages whose products are worked out, not listed by hand in COLLECTION_PRODUCT_SLUGS.
 * Budget LED headlights: every kit of the LED headlights page under BUDGET_LED_MAX_PRICE, lowest
 * price first (kits at one price keep their order on the LED headlights page). A price change in
 * products.ts moves a kit on or off the page by itself. scripts/make_og_images.py applies the
 * same rule to pick the page's link-preview photo.
 */
const DERIVED_PRODUCTS: Partial<Record<CollectionSlug, () => Product[]>> = {
  "budget-led-headlights": () =>
    collectionPageProducts("led-headlights")
      .filter((p) => lowestPrice(p) < BUDGET_LED_MAX_PRICE)
      .sort((a, b) => lowestPrice(a) - lowestPrice(b)),
};

/** Live products of a page: the products of every collection it merges, in catalogue-list order, no duplicates. */
export const collectionPageProducts = (slug: CollectionSlug): Product[] => {
  const derived = DERIVED_PRODUCTS[slug];
  if (derived) return derived();
  const slugs = unique(collectionIdsForSlug(slug).flatMap((id) => COLLECTION_PRODUCT_SLUGS[id] ?? []));
  return slugs
    .map((s) => ACTIVE_PRODUCTS_DATA.find((p) => p.slug === s))
    .filter((p): p is Product => Boolean(p));
};

/* ------------------------------------------------------------------ inline links */

/**
 * Body and FAQ text may link to another page of this site, written "[link text](/path/)".
 * The page renders the parts from textParts() (links as <Link>); plainText() drops the
 * markup for word counts and the FAQPage JSON-LD, so that matches the visible answer.
 * Site paths only (they start with "/").
 */
const LINK_SPLIT = /(\[[^\][]+\]\(\/[^\s()]*\))/;
const LINK_ONE = /^\[([^\][]+)\]\((\/[^\s()]*)\)$/;
const LINK_ALL = /\[([^\][]+)\]\((\/[^\s()]*)\)/g;

export type TextPart = string | { text: string; href: string };

export const textParts = (text: string): TextPart[] =>
  text
    .split(LINK_SPLIT)
    .filter(Boolean)
    .map((seg) => {
      const m = LINK_ONE.exec(seg);
      return m ? { text: m[1], href: m[2] } : seg;
    });

export const plainText = (text: string) => text.replace(LINK_ALL, "$1");

const link = (text: string, path: string) => `[${text}](${path})`;

/** Link to another collection page, or plain text when that page has no live products (never a link to a 404). */
const pageLink = (slug: CollectionSlug, text: string) =>
  collectionPageProducts(slug).length > 0 ? link(text, collectionPath(slug)) : text;

const SHOP_BY_CAR = link("Shop by car", "/shop-by-car/");

/** The T10 bulbs and when each one is the right pick: [slug, link text, reason]. The reasons repeat the product pages. */
const T10_CHOICE: readonly (readonly [string, string, string])[] = [
  ["super-bright-t10-led-bulbs", "The slim T10", "goes into narrow lamps"],
  ["t10-led-bulbs-super-bright", "The multi-chip T10", "gives the strongest light in parking lamps"],
  ["premium-t10-led-bulbs-ultra-bright", "The T10 W5W", "suits number plate and parking lights"],
  ["t10-led-bulbs-premium", "The premium T10", "is for cabin, door and trunk lights"],
  ["premium-t10-led-bulbs-ultra-bright-ceramic", "The ceramic T10", "stands heat well in lamps that stay on for long"],
  ["premium-t10-led-canbus-bulbs-8000k", "The Canbus 8000K T10", "is for cars that show a bulb warning"],
];

/** What the copy may use about a page's products. */
interface Ctx {
  products: Product[];
  count: number;
  min: number;
  max: number;
  range: string;
  has: (productSlug: string) => Product | undefined;
  /** Options of a product's variant group (e.g. its "Vehicle Sizing" list), [] if none. */
  options: (productSlug: string, variantName: string) => string[];
  /** Sockets from the products' "Socket" specs, first-seen order. */
  sockets: string[];
  brands: string[];
  /** One sentence with every product and its price (or the range and the two ends for long lists). */
  priceAnswer: (noun: string) => string;
}

const makeCtx = (products: Product[]): Ctx => {
  const prices = products.flatMap(pricesOf);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = min === max ? rs(min) : `${rs(min)} to ${rs(max)}`;
  const has = (s: string) => products.find((p) => p.slug === s);
  return {
    products,
    count: products.length,
    min,
    max,
    range,
    has,
    options: (s, v) => has(s)?.variants?.find((g) => g.name === v)?.options ?? [],
    sockets: unique(
      products.flatMap((p) => (p.specifications?.Socket ?? "").split("/").map((x) => x.trim()).filter(Boolean))
    ).sort((a, b) => socketRank(a) - socketRank(b)),
    brands: unique(products.map((p) => p.brand?.trim()).filter((b): b is string => Boolean(b))),
    priceAnswer: (noun) => {
      if (products.length === 1) return `The ${products[0].name} is ${priceText(products[0])}.`;
      if (products.length <= 6) {
        return `The ${products.length} ${noun} here cost ${range}: ${listText(products.map((p) => `${p.name} ${priceText(p)}`))}.`;
      }
      const lowest = products.filter((p) => Math.min(...pricesOf(p)) === min).map((p) => p.name);
      const highest = products.filter((p) => Math.max(...pricesOf(p)) === max).map((p) => p.name);
      return `The ${products.length} ${noun} here cost ${range}. The lowest price is for ${listText(lowest)}; the highest is for ${listText(highest)}.`;
    },
  };
};

type Copy = {
  name: string;
  h1: string;
  aboutTitle: string;
  /** Title without the brand; with " | Hasnain Auto" it must stay <= 60 characters. */
  titleStem: string;
  description: string;
  lead: string;
  body: (string | false | undefined)[];
  faqs: (CollectionFaq | false | undefined)[];
  headMeta?: CollectionPage["headMeta"];
  table?: CollectionTable;
};

/** "a", "a or b", "a, b or c". */
const orText = (items: readonly string[]) =>
  items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} or ${items[items.length - 1]}`;

/** "Fog light, 3 lens" -> "fog light, 3 lens"; "LED fog light" stays. */
const lowerFirst = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

/** The warranty line of an LED product. No `warranty` in the data means no warranty (the product page says the same). */
const warrantyLine = (p: Product) => p.warranty ?? "No warranty";

/**
 * Which kits have a warranty and which do not, from the product data: "The M8 Pro ... has no
 * warranty. The other 13 kits here each carry a 1-year replacement warranty."
 */
const warrantyAnswer = (products: Product[]): string => {
  const none = products.filter((p) => !p.warranty).map((p) => p.name);
  const covered = products.filter((p) => p.warranty);
  const kinds = unique(covered.map((p) => p.warranty as string));
  // Two warranties on one page (28 Dec 2026: Blaze 2000, 6 months): name the kits that differ from the usual one.
  const usual = [...kinds].sort(
    (a, b) => covered.filter((p) => p.warranty === b).length - covered.filter((p) => p.warranty === a).length
  )[0];
  const differ = covered.filter((p) => p.warranty !== usual);
  if (differ.length > 0)
    return para(
      none.length > 0 && `The ${listText(none)} ${none.length > 1 ? "have" : "has"} no warranty.`,
      ...differ.map((p) => `The ${p.name} has a ${(p.warranty as string).toLowerCase()}.`),
      `The other ${num(covered.length - differ.length)} kits here each carry a ${usual.toLowerCase()}.`
    );
  return para(
    none.length > 0 && `The ${listText(none)} ${none.length > 1 ? "have" : "has"} no warranty.`,
    covered.length > 0 &&
      (kinds.length === 1
        ? `${none.length > 0 ? `The other ${num(covered.length)} kits here each carry` : "Every kit here carries"} a ${kinds[0].toLowerCase()}.`
        : `${none.length > 0 ? "The other kits carry" : "Every kit here carries"} a warranty, stated on its product page.`)
  );
};

const WA_ASK = (text: string) => `https://wa.me/${BUSINESS_CONFIG.whatsappRaw}?text=${encodeURIComponent(text)}`;

const shopFaq = (what: string): CollectionFaq => ({
  q: `Can I buy ${what} at the shop or order online?`,
  a: `Both. Visit ${SHOP_ADDRESS} (${HOURS}), or order on this site or WhatsApp (${whatsapp}). ${COD_LINE}`,
});

/* ------------------------------------------------------------------ copy */

const COPY: Record<CollectionSlug, (c: Ctx) => Copy> = {
  "car-poshish-seat-covers": (c) => {
    const grades = SEAT_COVER_QUALITIES.filter((q) => c.has(q.productSlug));
    const hatch = grades.map((q) => q.hatchbackPrice);
    const sedan = grades.map((q) => q.sedanPrice);
    const size = (id: string) => POSHISH_CAR_SIZES.find((s) => s.id === id)?.examples ?? "";
    const warranty = c.products.find((p) => p.warranty)?.warranty;
    const plain = COVER_COLORS.filter((x) => x.surcharge === 0).map((x) => x.color);
    const extra = COVER_COLORS.filter((x) => x.surcharge > 0);
    return {
      name: "Car Poshish & Seat Covers",
      h1: "Car Poshish & Seat Covers",
      aboutTitle: "Car poshish (custom seat covers)",
      titleStem: "Car Poshish & Seat Covers Price in Rawalpindi",
      description: `Custom car poshish (seat covers) in ${grades.length} grades, ${c.range} a set for hatchbacks and sedans. Fitted in ${address.area}, ${address.city}. COD Pakistan.`,
      lead: `Custom car poshish (seat covers) from our own workshop, made for your exact car and fitted at ${SHOP}. Choose from ${num(grades.length)} grades, from plain leatherite to nappa-style leather, each with one price for a hatchback and one for a sedan: ${c.range} a set.`,
      body: [
        `Every set is measured, cut and hand-stitched for your car model with original fitting, so it is not a universal, off-the-shelf cover${warranty ? `, and every grade carries a ${warranty.toLowerCase()}` : ""}. Each set is ${POSHISH_MADE_TO_ORDER_PHRASE}.`,
        "PP is plain, smooth leatherite. LR9 has 9 panels with contrast piping. ST8 and ST27 are diamond-stitch designs with 8 and 27 panels. NS3 is nappa-style premium leather in a curved 3-panel design. The PP, LR9 and ST8 sets cover the front seats, the rear bench, the headrests and the armrest, and the ST27 diamond stitch wraps the seats, headrests and armrests.",
        `Hatchback prices are for cars such as ${size("hatchback")}; sedan prices are for ${size("sedan")}. SUV and 4x4 sets (${size("suv")}) are quoted on WhatsApp. Walk in for fitting at the shop, or order with cash on delivery anywhere in Pakistan.`,
      ],
      faqs: [
        {
          q: "How much does car poshish cost?",
          a: `A full set costs ${rs(Math.min(...hatch))} to ${rs(Math.max(...hatch))} for a hatchback and ${rs(Math.min(...sedan))} to ${rs(Math.max(...sedan))} for a sedan, depending on the grade. SUV and 4x4 sets are quoted on WhatsApp.`,
        },
        {
          q: "Is the poshish made for my car model?",
          a: "Yes. Every set is custom-made for your exact car model with original fitting: we measure, cut and hand-stitch each piece. It is not a universal, off-the-shelf cover.",
        },
        !!warranty && {
          q: "What warranty does the poshish have?",
          a: `Every grade carries a ${warranty.toLowerCase()}.`,
        },
        plain.length > 0 && {
          q: "Which colours can I choose?",
          a: `${listText(plain)} cost the listed price.${extra.length ? ` ${listText(extra.map((x) => x.color))} add ${listText(unique(extra.map((x) => rs(x.surcharge))))} to the set.` : ""}`,
        },
        {
          q: "Do you make poshish for SUVs and 4x4s?",
          a: `Yes. SUV and 4x4 sets (${size("suv")}) are quoted on WhatsApp: send your car model to ${whatsapp}.`,
        },
        {
          q: "Can I get poshish if I live outside Rawalpindi?",
          a: `Yes. Walk in for fitting at ${SHOP_ADDRESS}, or order on this site with cash on delivery anywhere in Pakistan. Our dispatch team calls to confirm the order before dispatch.`,
        },
      ],
    };
  },

  "car-covers": (c) => {
    const cover = c.has("waterproof-car-top-cover");
    const sizes = c.options("waterproof-car-top-cover", "Vehicle Sizing");
    return {
      name: "Car Top Covers",
      h1: "Car Top Covers",
      aboutTitle: "Fabrics and sizes",
      titleStem: "Car Top Cover (Parachute) Price in Rawalpindi",
      description: `Car top cover (body cover) tailored to your car, ${c.range}. Parachute, microfiber and fleece-lined fabrics, mirror pockets, driver zip. COD Pakistan.`,
      lead: `A car top cover (body cover) tailored to your car, with mirror pockets, a driver-side zip and elastic front and rear hems, from ${SHOP}. Price: ${c.range}.`,
      body: [
        cover &&
          "Choose from five fabrics: Chinese Fur (imported, with a soft fleece lining), Japanese Rubber Coat (heavy duty, with parachute reinforcement), Microfiber (a parachute outer fabric with a scratch-free microfiber lining, made for black and dark cars), Silver (silver-coated parachute fabric for dust protection indoors or in shade) and Silver Fur (local, fleece lined).",
        cover &&
          "If your car stays parked outdoors in direct sun and rain, our advice is the Japanese Rubber Coat or the Microfiber fabric. The Chinese Fur lamination can break down when long monsoon rain is followed by strong summer sun.",
        sizes.length > 0 && `Covers are cut in ${sizes.length} sizes: ${listText(sizes)}.`,
        `Buy at ${SHOP} or order with cash on delivery anywhere in Pakistan.`,
      ],
      faqs: [
        { q: "What is the price of a car top cover?", a: `${c.priceAnswer("covers")} Choose the fabric and your car size when you order.` },
        cover && {
          q: "Is it a parachute car cover?",
          a: "Two of the five fabrics are parachute fabric: Microfiber has a Japanese parachute outer layer with a microfiber lining, and Silver is a silver-coated parachute fabric. The Japanese Rubber Coat has parachute reinforcement.",
        },
        cover && {
          q: "Which fabric should I choose?",
          a: "For a car parked outdoors in direct sun and rain, choose the Japanese Rubber Coat or the Microfiber. Microfiber has a scratch-free lining for black and dark cars, and Silver is for dust protection in covered or shaded parking.",
        },
        sizes.length > 0 && { q: "Will the cover fit my car?", a: `It is cut to your car's size: ${listText(sizes)}.` },
        shopFaq("a car top cover"),
      ],
    };
  },

  "floor-mats": (c) => {
    const d5 = c.has("5d-all-weather-floor-mats");
    const tpe = c.has("tp-all-weather-floor-mats");
    const d5Cars = c.options("5d-all-weather-floor-mats", "Car Model");
    const tpeCars = c.options("tp-all-weather-floor-mats", "Vehicle Sizing");
    return {
      name: "5D & TPE Floor Mats",
      h1: "5D & TPE Car Floor Mats",
      aboutTitle: "5D or TPE mats",
      titleStem: "TPE & 5D Car Floor Mats Price in Rawalpindi",
      description: `5D molded and TPE (TP) car floor mats, ${c.range}. Deep-dish, washable, made for your car model. Cash on delivery across Pakistan.`,
      lead: `All-weather car floor mats in two types, 5D molded mats and heavy-duty TPE mats (thermoplastic elastomer, also called TP mats), at ${c.range}, from ${SHOP}.`,
      body: [
        d5 &&
          "The 5D mats are a multi-layer molded composite with high deep-dish edges that keep water and mud off the carpet, a driver heel pad and an anti-skid backing. They are washable and cover the full cabin, front and rear.",
        tpe &&
          "The TPE mats are injection-molded from heavy-duty thermoplastic elastomer, with deep spill channels and snap-lock holes for the factory floor hooks, so they do not slide under the pedals. They are safe to pressure wash.",
        d5 && d5Cars.length > 0 && `The 5D mats are made for ${listText(d5Cars)}.`,
        tpe && tpeCars.length > 0 && `The TPE mats come for ${listText(tpeCars)}.`,
        `Buy at the shop or order with cash on delivery anywhere in Pakistan.`,
      ],
      faqs: [
        { q: "What is the price of car floor mats?", a: c.priceAnswer("floor mats") },
        !!(d5 && tpe) && {
          q: "What is the difference between 5D and TPE mats?",
          a: "5D mats are a molded multi-layer composite with deep-dish edges and a driver heel pad. TPE mats are injection-molded from thermoplastic elastomer, with deep spill channels and snap-lock holes for the factory floor hooks.",
        },
        tpe && {
          q: "Are TP mats and TPE mats the same?",
          a: "Yes. Our TP mats are made of thermoplastic elastomer, which is what TPE stands for.",
        },
        (d5Cars.length > 0 || tpeCars.length > 0) && {
          q: "Which cars do you have mats for?",
          a: [d5Cars.length > 0 && `5D mats: ${listText(d5Cars)}.`, tpeCars.length > 0 && `TPE mats: ${listText(tpeCars)}.`]
            .filter(Boolean)
            .join(" "),
        },
        shopFaq("floor mats"),
      ],
    };
  },

  "dashboard-mats": (c) => {
    const mat = c.has("custom-dashboard-velvet-mat");
    const cars = c.options("custom-dashboard-velvet-mat", "Vehicle Compatibility");
    return {
      name: "Dashboard Mats",
      h1: "Dashboard Cover (Velvet Mat)",
      aboutTitle: "Laser-cut velvet dashboard mat",
      titleStem: "Dashboard Cover & Mat Price in Pakistan",
      description: `Laser-cut black velvet dashboard cover (dashboard mat) made for your car model, ${c.range}. Anti-glare, anti-slip silicone backing. COD across Pakistan.`,
      lead: `A dashboard cover (dashboard mat) in black velvet, laser cut for your car model: ${c.range}, from ${SHOP}.`,
      body: [
        mat &&
          "The mat is high-density thermal velvet with computer laser-cut openings for the AC vents, defrosters and speakers, and an anti-slip silicone backing that holds it in place without adhesive.",
        mat &&
          "The black velvet cuts the sun glare that reflects off the dashboard into the windscreen, and it shields the dashboard from direct sun, which dries out, fades and cracks a bare dashboard over time.",
        cars.length > 0 && `It is made for ${listText(cars)}.`,
        `Buy it at the shop or order with cash on delivery anywhere in Pakistan. If your car is not listed, send the model and year on WhatsApp (${whatsapp}).`,
      ],
      faqs: [
        { q: "What is the price of a dashboard cover?", a: c.priceAnswer("dashboard mats") },
        cars.length > 0 && { q: "Which cars is the dashboard mat made for?", a: `${listText(cars)}.` },
        mat && {
          q: "Does it cover the AC vents or speakers?",
          a: "No. It is laser cut with openings for the AC vents, defrosters and speakers.",
        },
        mat && { q: "Does it need glue?", a: "No. The anti-slip silicone backing holds it in place without adhesive." },
        shopFaq("a dashboard mat"),
      ],
    };
  },

  "air-press": (c) => {
    const oem = c.has("oem-clip-on-airpress");
    const txr = c.has("txr-premium-airpress");
    const oemCars = c.options("oem-clip-on-airpress", "Vehicle Category");
    const txrCars = c.options("txr-premium-airpress", "Vehicle Sizing");
    return {
      name: "Airpress & Door Visors",
      h1: "Airpress for Car (Door Visors)",
      aboutTitle: "OEM clip-on or TXR airpress",
      titleStem: "Car Airpress & Door Visors Price in Pakistan",
      description: `Airpress for car (air press door visors): 4-piece sets for front and rear doors, ${c.range}. Smoke tint, hatchback to 4x4 sizes. COD Pakistan.`,
      lead: `Airpress (air press, door visors or rain guards) for your car: ${c.count === 1 ? "a 4-piece set" : `${num(c.count)} 4-piece sets`} for the front and rear doors, ${c.range}, from ${SHOP}.`,
      body: [
        oem &&
          `The OEM Clip-On Airpress is impact-resistant tinted acrylic in gloss dark smoke, held by stainless steel OEM clips plus 3M tape.${oemCars.length ? ` It comes for ${listText(oemCars)}.` : ""}`,
        txr &&
          `The TXR Premium Airpress is an injection-molded set in deep gloss smoke tint with pre-applied tape.${txrCars.length ? ` It comes for ${listText(txrCars)}.` : ""}`,
        "With airpress fitted you can keep the windows slightly open in the rain.",
        `Fitting is available at the shop, and you can also order with cash on delivery anywhere in Pakistan.`,
      ],
      faqs: [
        { q: "What is the price of airpress for a car?", a: c.priceAnswer("airpress sets") },
        !!(oem && txr) && {
          q: "What is the difference between OEM clip-on and TXR airpress?",
          a: "The OEM Clip-On set locks into the window channel with stainless steel clips plus 3M tape. The TXR set is injection-molded and fixed with pre-applied tape.",
        },
        { q: "Is it a full set for all four doors?", a: "Yes. Each airpress is a 4-piece set: 2 for the front doors and 2 for the rear." },
        (oemCars.length > 0 || txrCars.length > 0) && {
          q: "Which cars do you have airpress for?",
          a: [oemCars.length > 0 && `OEM Clip-On: ${listText(oemCars)}.`, txrCars.length > 0 && `TXR: ${listText(txrCars)}.`]
            .filter(Boolean)
            .join(" "),
        },
        shopFaq("airpress"),
      ],
    };
  },

  "sunshades-curtains": (c) => {
    const mesh = c.has("flexible-magnetic-window-curtains");
    const aura = c.has("aura-retractable-roller-curtains");
    const meshSizes = c.options("flexible-magnetic-window-curtains", "Vehicle Sizing");
    const auraSets = c.options("aura-retractable-roller-curtains", "Set Package");
    return {
      name: "Car Curtains & Sunshades",
      h1: "Car Curtains & Sunshades",
      aboutTitle: "Mesh curtains or roller shades",
      titleStem: "Car Curtains & Sunshades Price in Pakistan",
      description: `Car window curtains and sunshades: 4-piece dark-mesh curtains and Aura roller shades, ${c.range}. Car and SUV sizes. COD across Pakistan.`,
      lead: `Car curtains and window sunshades for heat, glare and privacy: ${c.count === 1 ? "one set" : `${num(c.count)} sets`} at ${c.range}, from ${SHOP}.`,
      body: [
        mesh &&
          `The ${link("dark-mesh window curtains", `/product/${mesh.slug}/`)} are a 4-piece set (2 front, 2 rear) in breathable dark mesh, often called burqa fabric, on a flexible spring-steel frame.${meshSizes.length ? ` They come in ${num(meshSizes.length)} sizes: ${listText(meshSizes)}.` : ""} They keep direct sun off children, rear passengers and the upholstery.`,
        aura &&
          `The ${link("Aura roller sunshades", `/product/${aura.slug}/`)} have a slim anodized aluminium housing and a solar-reflective perforated screen that rolls back into the housing when you release it.${auraSets.length ? ` Sets: ${listText(auraSets)}.` : ""}`,
        para(
          mesh && aura ? "Both shade the cabin while you can still see out through them." : "You can still see out through the shade.",
          "Buy at the shop or order with cash on delivery anywhere in Pakistan."
        ),
      ],
      faqs: [
        { q: "What is the price of car curtains?", a: c.priceAnswer("curtain sets") },
        mesh && {
          q: "Can I see out through the mesh curtains?",
          a: "Yes. The dark mesh shades the cabin and gives privacy from outside, while you keep a clear view out.",
        },
        mesh && {
          q: "Can I open the windows with the mesh curtains on?",
          a: "Yes. You can roll the windows down when parked or driving slowly and get fresh air through the mesh.",
        },
        meshSizes.length > 0 && { q: "Will the curtains fit my car?", a: `The mesh curtains come in these sizes: ${listText(meshSizes)}.` },
        shopFaq("car curtains"),
      ],
    };
  },

  "car-perfumes": (c) => {
    const volcano = c.has("volcano-lava-car-aroma-diffuser");
    return {
      name: "Car Perfumes & Diffusers",
      h1: "Car Perfume Diffusers",
      aboutTitle: "How the diffuser works",
      titleStem: "Car Perfume Diffuser Price in Pakistan",
      description: `Car perfume diffuser: the Volcano Lava car aroma diffuser and ultrasonic humidifier, ${c.range}. USB powered, dual-colour LED light. COD across Pakistan.`,
      lead: `Car perfume diffusers that fill the cabin with a light scented mist. ${c.count === 1 ? `This collection has one product, the ${c.products[0].name}, at ${c.range}.` : `${c.count} products at ${c.range}.`}`,
      body: [
        volcano &&
          "The Volcano diffuser uses ultrasonic mist: it turns water and essential oil or car perfume into a cool mist that rises from a volcano-shaped core, lit by red and blue LED light.",
        volcano &&
          "It is USB powered, so it runs from your car's USB port, and it also works as a humidifier for a dry air-conditioned cabin. It sits on the dashboard, and the mist helps clear smoke, food and stale air smells.",
        `Buy it at ${SHOP_ADDRESS} (${HOURS}), or order on this site or WhatsApp (${whatsapp}). ${COD_LINE}`,
      ],
      faqs: [
        { q: "What is the price of a car perfume diffuser?", a: c.priceAnswer("diffusers") },
        volcano && { q: "What do I put in the diffuser?", a: "Water with essential oil or your car perfume." },
        volcano && { q: "How is it powered?", a: "From USB, so it runs from the car's USB port." },
        volcano && { q: "Does it have a light?", a: "Yes. It has dual-colour LED light, red and blue." },
      ],
    };
  },

  "led-headlights": (c) => {
    const projectors = c.products.filter((p) => /projector lens/i.test(p.name)).map((p) => p.name);
    const copperBrands = unique(
      c.products.filter((p) => /copper/i.test(p.name) && p.brand).map((p) => p.brand as string)
    );
    const m8 = c.has("m8-pro-led-headlight");
    const v150 = c.has("led-headlight-auto-intelligent-system-v150");
    const wooden = c.has("copper-led-headlights-h4-wooden-box");
    return {
      name: "LED Headlights",
      h1: "Car LED Headlights",
      aboutTitle: "Sockets, brands and fitting",
      titleStem: "Car LED Headlights Price in Pakistan",
      description: `${c.count} car LED headlight kits and projector lens bulbs (${c.sockets.join(", ")}), ${c.range}. Free fitting in ${address.area}, ${address.city}. COD Pakistan.`,
      lead: `LED headlight kits and mini projector lens (headlight) bulbs for cars, in ${listText(c.sockets)} sockets: ${c.count} kits at ${c.range}. Fitting and beam calibration are free at our ${address.area} workshop.`,
      body: [
        para(
          c.brands.length > 0 && `Brands here: ${listText(c.brands)}.`,
          c.sockets.includes("H4") && "H4 is a dual-beam socket, so one H4 bulb gives both the low and the high beam."
        ),
        para(
          projectors.length > 0 &&
            `Mini projector lens bulbs (${listText(projectors)}) put a small lens in front of the LED for a sharp cut-off line.`,
          copperBrands.length > 0 && `Copper kits from ${listText(copperBrands)} have copper tubes or a copper body.`,
          c.has("sh-pro-two-colour-led-headlight") && "The SH Pro gives white and warm yellow light from one light.",
          c.has("ktm-ai-led-headlight") && "The KTM Ai kit has 2 bulbs (one pair) with external drivers and is controlled from a mobile app.",
          v150 && `The ${link("V-150 kit", `/product/${v150.slug}/`)} comes in a hard case with two external drivers (${priceText(v150)}).`,
          wooden && `The ${link("H4 copper kit in a wooden box", `/product/${wooden.slug}/`)} has four copper heat pipes (${priceText(wooden)}).`
        ),
        para(
          m8 &&
            `On a small budget? The ${link("M8 Pro LED headlight", `/product/${m8.slug}/`)} is ${lowestPrice(m8) === c.min ? "our lowest-priced kit" : "a budget kit"} at ${priceText(m8)}${m8.warranty ? "" : ", and it has no warranty"}.`,
          `The kits under ${rs(BUDGET_LED_MAX_PRICE)} are together, lowest price first, on the ${pageLink("budget-led-headlights", "budget LED headlights")} page.`
        ),
        `Our car headlight kits are plug and play and, except for the M8 Pro and Blaze 2000, Canbus error-free. Not sure which socket your car takes? Pick your car in ${SHOP_BY_CAR} to see the kits that fit it, or send your car model and year on WhatsApp. You can order with cash on delivery anywhere in Pakistan.`,
      ],
      faqs: [
        { q: "What is the price of LED headlights?", a: c.priceAnswer("kits") },
        {
          q: "Which socket does my car use?",
          a: `The kits here come in ${listText(c.sockets)}. The socket depends on your car model and year: pick your car in ${SHOP_BY_CAR} on this site to see the kits that fit it, or send your model and year on WhatsApp (${whatsapp}).`,
        },
        {
          q: "Is fitting included?",
          a: `Yes. Fitting and beam calibration are free at our workshop: ${SHOP_ADDRESS}.`,
        },
        { q: "Will LED headlights show an error on my dashboard?", a: "Our car headlight kits are plug and play and, except for the M8 Pro and Blaze 2000, Canbus error-free." },
        { q: "Do your LED headlights have a warranty?", a: warrantyAnswer(c.products) },
        projectors.length > 0 && {
          q: "What is a projector lens LED bulb?",
          a: `A mini projector lens bulb has a small lens in front of the LED that gives a sharp cut-off line. Here: ${listText(projectors)}.`,
        },
      ],
    };
  },

  "budget-led-headlights": (c) => {
    const cheapest = c.products[0];
    const covered = c.products.filter((p) => p.warranty);
    const kinds = unique(covered.map((p) => p.warranty as string));
    const coveredFrom = covered.length > 0 ? Math.min(...covered.map(lowestPrice)) : 0;
    // Kits without a warranty that cost as much as the ones that have one: the "From Rs ..." sentence names them.
    const bareAbove = c.products.filter((p) => !p.warranty && lowestPrice(p) >= coveredFrom).map((p) => p.name);
    // The other kits without a warranty, besides the lowest-priced one.
    const bareBelow = c.products.filter((p) => !p.warranty && p !== cheapest && lowestPrice(p) < coveredFrom);
    const productLink = (p: Product) => link(p.name, `/product/${p.slug}/`);
    const projectors = c.products.filter((p) => /projector lens/i.test(p.name)).map((p) => p.name);
    const m8 = c.has("m8-pro-led-headlight");
    const shPro = c.has("sh-pro-two-colour-led-headlight");
    const all = makeCtx(collectionPageProducts("led-headlights"));
    // What a buyer may put first. Each reason is named only while a kit on the page has it.
    const reasons = orText(
      [
        `the lowest price${m8 && cheapest === m8 && !m8.warranty ? " (the M8 Pro, which has no warranty)" : ""}`,
        covered.length > 0 && "a warranty",
        projectors.length > 0 && "the sharp cut-off line of a projector lens",
        shPro && "white and warm yellow light from one light",
      ].filter((x): x is string => Boolean(x))
    );
    return {
      name: extraPageName("budget-led-headlights"),
      h1: "Budget LED Headlights for Cars",
      aboutTitle: "What you get at each price",
      titleStem: "Cheap LED Headlights Price in Rawalpindi",
      description: `Our ${c.count} lowest-priced car LED headlight kits, ${c.range}, lowest price first, with each kit's warranty stated. Free fitting in ${address.area}, ${address.city}.`,
      lead: `Cheap LED headlights for cars, with the facts on each one: these are our ${num(c.count)} lowest-priced kits, every one under ${rs(BUDGET_LED_MAX_PRICE)}, listed from the lowest price up (${c.range}). Fitting and beam calibration are free at our ${address.area} workshop.`,
      body: [
        para(
          `The lowest price is the ${productLink(cheapest)} at ${priceText(cheapest)}${cheapest.specifications?.Socket ? `, in ${cheapest.specifications.Socket} sockets` : ""}.`,
          cheapest.warranty ? `It carries a ${cheapest.warranty.toLowerCase()}.` : "At this price it comes without a warranty.",
          m8 && cheapest === m8 && "Each of its two bulbs still has its own separate driver.",
          bareBelow.length > 0 &&
            `The ${listText(bareBelow.map((p) => `${productLink(p)} (${priceText(p)})`))} ${bareBelow.length > 1 ? "have" : "has"} no warranty either.`
        ),
        covered.length > 0 &&
          `From ${rs(coveredFrom)} the kits here carry ${kinds.length === 1 ? `a ${kinds[0].toLowerCase()}` : "a warranty"}${bareAbove.length > 0 ? `, except the ${listText(bareAbove)}, which ${bareAbove.length > 1 ? "have" : "has"} none` : ""}. The table below gives the sockets, price and warranty of each kit.`,
        para(
          projectors.length > 0 &&
            `Mini projector lens bulbs (${listText(projectors)}) put a small lens in front of the LED for a sharp cut-off line.`,
          shPro && "The SH Pro gives white and warm yellow light from one light.",
          c.has("ktm-ai-led-headlight") && "The KTM Ai kit has 2 bulbs (one pair) with external drivers and is controlled from a mobile app."
        ),
        `Which one is best for you depends on the socket your car takes and on what you put first: ${reasons}. Not sure about the socket? Pick your car in ${SHOP_BY_CAR}, or send your car model and year on WhatsApp (${whatsapp}).`,
        `All ${all.count} of our kits, up to ${rs(all.max)}, are on the ${pageLink("led-headlights", "car LED headlights")} page. ${COD_LINE}`,
      ],
      faqs: [
        {
          q: "Which is the cheapest (sasti) LED headlight you sell?",
          a: `The ${cheapest.name}, at ${priceText(cheapest)}. ${cheapest.warranty ? `It carries a ${cheapest.warranty.toLowerCase()}.` : "It has no warranty."}`,
        },
        { q: "What is the price of cheap LED headlights?", a: c.priceAnswer("kits") },
        {
          q: "Which is the best budget LED headlight for my car?",
          a: `No one kit is the best for every car. It depends on the socket your car takes and on what you put first: ${reasons}. Send your car model and year on WhatsApp (${whatsapp}) and we tell you which of these kits fit it.`,
        },
        { q: "Do cheap LED headlights have a warranty?", a: warrantyAnswer(c.products) },
        {
          q: "Is fitting included?",
          a: `Yes. Fitting and beam calibration are free at our workshop: ${SHOP_ADDRESS} (${HOURS}).`,
        },
        {
          q: "Which socket does my car use?",
          a: `The kits here come in ${listText(c.sockets)}. The socket depends on your car model and year: pick your car in ${SHOP_BY_CAR} on this site to see the kits that fit it, or send your model and year on WhatsApp (${whatsapp}).`,
        },
        m8 && {
          q: "Will a budget LED headlight show an error on my dashboard?",
          a: "Our car headlight kits are plug and play and, except for the M8 Pro and Blaze 2000, Canbus error-free.",
        },
      ],
      table: {
        title: "Price and warranty of each kit",
        caption: "Budget LED headlight kits: sockets, price and warranty, lowest price first",
        columns: ["Kit", "Sockets", "Price", "Warranty"],
        rows: c.products.map((p) => [
          { text: p.name, href: `/product/${p.slug}/` },
          p.specifications?.Socket ?? "Ask us",
          priceText(p),
          warrantyLine(p),
        ]),
      },
    };
  },

  "liu-hjg-fog-lights": (c) => {
    // A model counts as "with a page" only while its product is live.
    const pageOf = (m: (typeof LIU_HJG_MODELS)[number]) => (m.productSlug ? c.has(m.productSlug) : undefined);
    const others = LIU_HJG_MODELS.filter((m) => !pageOf(m));
    const total = LIU_HJG_MODELS.length;
    const pairs = others.filter((m) => m.soldAs === "Pair");
    const singles = others.filter((m) => m.soldAs === "Single piece");
    const label = (m: (typeof LIU_HJG_MODELS)[number]) => `${m.model} (${lowerFirst(m.type)})`;
    const four = c.has("liu-hjg-projector-fog-lights-4-lens");
    const fourCode = four ? LIU_HJG_MODELS.find((m) => m.productSlug === four.slug)?.model : undefined;
    const fourBox = four?.specifications?.["Maker's Box Rating"];
    const p115 = c.has("liu-hjg-h-p115-3-lens-fog-light");
    const s124 = c.has("liu-hjg-s124-3-lens-fog-light");
    const bike = c.has("liu-hjg-j-c20-bike-light");
    const bare = LIU_HJG_MODELS.filter((m) => pageOf(m) && !pageOf(m)?.warranty).map((m) => m.model);
    const priced = c.products.map((p) => `${p.name} ${priceText(p)}`);
    const askPrice = (m: (typeof LIU_HJG_MODELS)[number]) =>
      WA_ASK(`Assalam-o-Alaikum Hasnain Auto, please tell me the price of the LIU HJG ${m.model} (${lowerFirst(m.type)}).`);
    return {
      name: extraPageName("liu-hjg-fog-lights"),
      h1: "LIU HJG Fog Lights",
      aboutTitle: "HJG models and prices",
      titleStem: "LIU HJG Fog Lights Price in Rawalpindi",
      description: `HJG fog lights price in Pakistan: ${four ? `LIU HJG 4 lens projector pair ${priceText(four)}` : c.range}${others.length > 0 ? `, ${others.length} more HJG models on WhatsApp` : ""}. Fitting in ${address.area}, ${address.city}. COD Pakistan.`,
      lead: `HJG fog lights from LIU HJG at ${SHOP}: ${num(total)} models, from single LED fog lights to 3 lens and 4 lens pairs.${four ? ` The 4 lens projector pair is ${priceText(four)}.` : ""}${others.length > 0 ? " For any other model, ask the price on WhatsApp." : ""}`,
      headMeta: { count: total, noun: "models", tail: four ? `4 lens pair ${priceText(four)}` : c.range },
      body: [
        four &&
          `The ${link("LIU HJG 4 lens projector fog lights", `/product/${four.slug}/`)}${fourCode ? ` (model ${fourCode})` : ""} are a pair of lights with four projector lenses in each. They give white light, yellow light or both together, with a high beam and a dipper. They sit behind the front grille, which is why people also call them HJG grill lights. Price: ${priceText(four)} a pair${four.warranty ? `, with a ${four.warranty.toLowerCase()}` : ""}.`,
        (p115 || s124) &&
          para(
            p115 &&
              `The ${link("LIU HJG H-P115", `/product/${p115.slug}/`)} is the 3 lens pair in the same style, with white and yellow light, a red parking light and three fans in each light: ${priceText(p115)} a pair.`,
            s124 &&
              `The ${link("LIU HJG S124", `/product/${s124.slug}/`)} is a slim, flat 3 lens pair with fan cooling: ${priceText(s124)} a pair.`
          ),
        bike &&
          `For a motorcycle there is the small ${link("LIU HJG J-C20 bike light", `/product/${bike.slug}/`)} with parking, yellow, white, high and flasher modes: ${priceText(bike)} for one light.`,
        others.length > 0 &&
          para(
            `The other ${num(others.length)} models have no page of their own yet, so the table below lists them by model code.`,
            pairs.length > 0 && `Sold in pairs: ${listText(pairs.map(label))}.`,
            singles.length > 0 && `Sold as single pieces: ${listText(singles.map(label))}.`
          ),
        others.length > 0 &&
          `To get a price, tap "Ask the price on WhatsApp" next to the model: the message already names it. Send your car or bike with it and we tell you whether that light suits it.`,
        `Fitting is available at ${SHOP_ADDRESS} (${HOURS}). ${COD_LINE} For off-road light bars, see the ${pageLink("fog-lights-light-bars", "fog lights and light bars")}.`,
      ],
      faqs: [
        {
          q: "What is the price of HJG fog lights in Pakistan?",
          a: para(
            `At our shop: ${listText(priced)}.`,
            others.length > 0 &&
              `For the other ${num(others.length)} LIU HJG models (${listText(others.map((m) => m.model))}), ask us on WhatsApp (${whatsapp}) and we send the price.`
          ),
        },
        {
          q: "Which HJG lights do you have?",
          a: `${num(total)[0].toUpperCase()}${num(total).slice(1)} LIU HJG models: ${listText(LIU_HJG_MODELS.map(label))}.`,
        },
        {
          q: "Where can I buy HJG lights in Rawalpindi?",
          a: `At Hasnain Auto: ${SHOP_ADDRESS} (${HOURS}). Fitting is available at the shop.`,
        },
        {
          q: "Do you send HJG lights to other cities?",
          a: `Yes. ${four ? "Models with a price in the table can be ordered on this site, and any other model on WhatsApp" : "Order on WhatsApp"} (${whatsapp}). ${COD_LINE}`,
        },
        four && {
          q: "Is the HJG 4 lens fog light for a car or a bike?",
          a: `It is the big 4 lens light for cars, and the price is for two lights. ${bike ? `The small HJG light for a motorcycle is the ${link("J-C20", `/product/${bike.slug}/`)}.` : `For a motorcycle, see our ${pageLink("motorcycle-led-headlights", "motorcycle LED headlights")}.`}`,
        },
        !!(four && fourBox) && {
          q: "How many watts is the HJG 4 lens fog light, and is it waterproof?",
          a: `The maker's box says ${fourBox}. That is the maker's rating, printed on the box.`,
        },
        !!(four && four.warranty) && {
          q: "What warranty do HJG lights have?",
          a: `The 4 lens pair has a ${(four.warranty as string).toLowerCase()}.${bare.length > 0 ? ` The ${listText(bare)} ${bare.length > 1 ? "have" : "has"} no warranty.` : ""}${others.length > 0 ? " For another model, ask about its warranty when you ask the price." : ""}`,
        },
      ],
      table: {
        title: "LIU HJG models",
        caption: "LIU HJG fog light models: type, how each is sold, and price",
        columns: ["Model", "Type", "Sold as", "Price"],
        rows: LIU_HJG_MODELS.map((m) => {
          const product = pageOf(m);
          return product
            ? [{ text: `LIU HJG ${m.model}`, href: `/product/${product.slug}/` }, m.type, m.soldAs, priceText(product)]
            : [
                `LIU HJG ${m.model}`,
                m.type,
                m.soldAs,
                { text: "Ask the price on WhatsApp", href: askPrice(m), label: `Ask the price of the LIU HJG ${m.model} on WhatsApp` },
              ];
        }),
      },
    };
  },

  "fog-lights-light-bars": (c) => {
    const hjg = c.has("liu-hjg-projector-fog-lights-4-lens");
    const p115 = c.has("liu-hjg-h-p115-3-lens-fog-light");
    const s124 = c.has("liu-hjg-s124-3-lens-fog-light");
    const four = c.has("4x4-led-off-road-light-bar-4-lens");
    const five = c.has("led-off-road-light-bar-5-lens");
    return {
      name: "Fog Lights & Light Bars",
      h1: "LED Fog Lights & Light Bars",
      aboutTitle: "White and yellow light",
      titleStem: "LED Fog Lights & Light Bars Price in Pakistan",
      description: `${hjg ? "LIU HJG projector fog lights" : "LED fog lights"} and off-road light bars in pairs, ${c.range}. White and yellow light. Fitting in ${address.area}, ${address.city}. COD Pakistan.`,
      lead: `LED fog lights and off-road light bars, sold in pairs with brackets and hardware in the box: ${c.count === 1 ? "one model" : `${num(c.count)} models`} at ${c.range}, from ${SHOP}.`,
      body: [
        hjg &&
          `The ${link("LIU HJG projector fog lights", `/product/${hjg.slug}/`)} are our signature pair, also called grill lights because they sit behind the front grille. Each light has four projector lenses and gives white light, yellow light or both together, with a high beam and a dipper. The wiring is plug-in. Every LIU HJG model we sell is on the ${pageLink("liu-hjg-fog-lights", "LIU HJG fog lights")} page.`,
        !!(p115 && s124) &&
          `There are two 3 lens HJG pairs too: the ${link("H-P115", `/product/${p115.slug}/`)} (${priceText(p115)}) with a red parking light, and the slim ${link("S124", `/product/${s124.slug}/`)} (${priceText(s124)}). These two have no warranty.`,
        (four || five) &&
          `${four && five ? "The two light bars use" : "The light bar uses"} projector lenses and ${four && five ? "give" : "gives"} white (6000K) light for dark roads and yellow (3000K) light for fog, rain and dust. Yellow is the colour to switch to in fog: it cuts through fog, dust and heavy rain and reduces glare.`,
        para(
          four && `The ${link("4-lens light bar", `/product/${four.slug}/`)} is the shorter pair and has four modes: white, yellow, a white and yellow mix, and a flashing mode for emergencies and off-road groups.`,
          five && `The ${link("5-lens light bar", `/product/${five.slug}/`)} is the longer pair, in a die-cast aluminium housing with red accents, and switches between white and yellow.`
        ),
        `${four || five ? "The light bars run on 12V and mount on a bull bar, the bumper or the roof, so they suit pickups, 4x4s and SUVs as well as cars. " : ""}Fitting is available at the shop, and you can order with cash on delivery anywhere in Pakistan.`,
      ],
      faqs: [
        { q: "What is the price of LED fog lights?", a: `${c.priceAnswer("fog lights and light bars")} Each is a pair.` },
        hjg &&
          (four || five) && {
            q: "Fog lights or a light bar: which should I choose?",
            a: `For a car, the LIU HJG pair hides behind the grille and has a dipper for oncoming traffic. For a pickup or 4x4 with a bull bar, a light bar costs less and bolts on outside.`,
          },
        {
          q: "Which light colour should I use in fog?",
          a: `Yellow is the setting for fog, rain and dust; white is for clear roads at night. ${c.count > 1 ? "All of our fog lights and light bars have" : "Ours has"} both colours.`,
        },
        {
          q: "Will they fit my car?",
          a: `${hjg ? "The LIU HJG pair goes behind the front grille of almost any car with enough room there. " : ""}${four || five ? "The light bars are 12V and come with brackets for a bull bar, bumper or roof mount. " : ""}Fitting is available at ${SHOP}.`,
        },
        shopFaq("fog lights"),
      ],
    };
  },

  "t10-parking-lights": (c) => {
    const canbus = c.products.filter((p) => /canbus/i.test(p.name)).map((p) => p.name);
    return {
      name: "T10 Parking Lights",
      h1: "T10 LED Parking Light Bulbs",
      aboutTitle: "Where T10 bulbs fit",
      titleStem: "T10 LED Parking Light Bulbs Price in Pakistan",
      description: `T10 (W5W / 194) LED bulbs for parking lights, number plates and cabin lights, ${c.range}. 12V plug and play, Canbus option. COD across Pakistan.`,
      lead: `T10 LED bulbs for parking (pilot) lights, number plate lights and cabin, map and trunk lights: ${num(c.count)} types at ${c.range}, from ${SHOP}.`,
      body: [
        "T10 is the small push-in wedge bulb, also sold as W5W or 194. Cars and motorcycles use it in parking lights, speedometers, door courtesy lights, cabin and map lights, trunk lights and number plate lights.",
        "Every bulb here is 12V and plug and play: pull out the old glass bulb and push the LED in, with no wiring. The LEDs replace the yellowish factory bulbs with white light and draw little power.",
        para("Which one to choose?", ...T10_CHOICE.map(([slug, text, why]) => c.has(slug) && `${link(text, `/product/${slug}/`)} ${why}.`)),
        `For bigger roof and dome lights, see the ${pageLink("interior-led-lights", "interior LED lights")}: festoon bulbs and LED panels. Fitting is available at the shop, and you can order with cash on delivery anywhere in Pakistan.`,
      ],
      faqs: [
        { q: "What is the price of T10 LED bulbs?", a: c.priceAnswer("T10 bulbs") },
        {
          q: "Where do T10 bulbs fit?",
          a: "In parking (pilot) lights, number plate lights, door courtesy lights, and cabin, map and trunk lights that take a T10 (W5W / 194) wedge bulb.",
        },
        { q: "Do I need any wiring?", a: "No. They are 12V plug and play: the LED pushes into the T10 holder in place of the old bulb." },
        canbus.length > 0 && { q: "Which T10 bulb is Canbus?", a: `The ${listText(canbus)} ${canbus.length > 1 ? "are each" : "are"} Canbus error-free.` },
        shopFaq("T10 bulbs"),
      ],
    };
  },

  "interior-led-lights": (c) => {
    const dome = c.has("super-bright-led-interior-dome-lights");
    const kit = c.has("premium-auto-led-interior-light-kit");
    const festoons = c.products.filter((p) => /festoon/i.test(p.name)).map((p) => link(p.name, `/product/${p.slug}/`));
    return {
      name: "Interior LED Lights",
      h1: "Car Interior LED Lights",
      aboutTitle: "Cabin LED panels and festoon bulbs",
      titleStem: "Car Interior LED Lights Price in Pakistan",
      description: `Car interior LED lights: LED panels with adapters and festoon bulbs for roof, map and trunk lights, ${c.range}. No soldering. COD Pakistan.`,
      lead: `LED panels and festoon bulbs that replace dim yellow cabin bulbs: ${num(c.count)} items at ${c.range}, from ${SHOP}.`,
      body: [
        para(
          dome && `The ${link("LED dome lights", `/product/${dome.slug}/`)} are 4 round LED panels in bright white.`,
          kit && `The ${link("LED interior light kit", `/product/${kit.slug}/`)} has 2 rectangular LED panels with T10 and festoon adapters.`,
          (dome || kit) &&
            "The panels fit inside roof (dome), map and trunk light covers, have a peel-and-stick backing and plug in with the connectors supplied, so no soldering is needed. They light the whole cabin in white (6000K), which helps when you are reading, looking for something at night or loading the boot."
        ),
        festoons.length > 0 && `Festoon bulbs replace the bulb in dome, map, door and number plate lights: ${listText(festoons)}.`,
        `For the small wedge bulbs in parking and number plate lights, see the ${pageLink("t10-parking-lights", "T10 parking lights")}. Fitting is available at the shop, and you can order with cash on delivery anywhere in Pakistan.`,
      ],
      faqs: [
        { q: "What is the price of car interior LED lights?", a: c.priceAnswer("items") },
        (dome || kit) && {
          q: "Will the LED panels fit my car's roof light?",
          a: "They are made to fit inside roof (dome), map and trunk light covers and connect with the adapters in the box. The light kit includes T10 and festoon adapters.",
        },
        { q: "Do I need any wiring?", a: "No soldering. The panels stick on with their peel-and-stick backing and plug in with the connectors supplied; the bulbs simply replace the old ones." },
        shopFaq("interior LED lights"),
      ],
    };
  },

  "motorcycle-led-headlights": (c) => {
    const rego = c.has("rego-motorcycle-led-headlight");
    const jc20 = c.has("liu-hjg-j-c20-bike-light");
    return {
      name: "Motorcycle LED Headlights",
      h1: "Motorcycle LED Headlights",
      aboutTitle: "Light, voltage and fitting",
      titleStem: "Motorcycle LED Headlight Price in Pakistan",
      description: `Motorcycle LED lights: REGO pair${jc20 ? " and LIU HJG J-C20" : ""}, white and yellow, ${c.range}. 12V to 80V, for 70cc to heavy bikes. COD in Pakistan.`,
      lead: `LED headlights for motorcycles: ${c.count === 1 ? `the ${c.products[0].name}, a small dual-pod projector light,` : `${num(c.count)} lights`} at ${c.range}, from ${SHOP}.`,
      body: [
        rego &&
          `The ${link("REGO motorcycle light", `/product/${rego.slug}/`)} is a pair of small round lights with a switch. It gives white (6000K) light for night riding and yellow (3000K) light for fog and rain, through projector lenses in a red and black aluminium housing. Aim them low so that they do not dazzle oncoming traffic.`,
        rego &&
          "It runs on 12V to 80V and is made for motorcycles from 70cc, 125cc and 150cc to heavy bikes, and it also works on cars, rickshaws and e-bikes.",
        jc20 &&
          `The ${link("LIU HJG J-C20", `/product/${jc20.slug}/`)} is a small 3 LED light with parking, yellow, white, high and flasher modes, 12V to 80V. It is ${priceText(jc20)} for one light and has no warranty.`,
        `For car headlights, see the ${pageLink("led-headlights", "car LED headlights")} and the ${pageLink("fog-lights-light-bars", "fog lights and light bars")}.`,
        `Fitting is available at ${SHOP_ADDRESS} (${HOURS}). You can also order on this site or WhatsApp (${whatsapp}). ${COD_LINE}`,
      ],
      faqs: [
        { q: "What is the price of a motorcycle LED headlight?", a: c.priceAnswer("lights") },
        rego && {
          q: "Will it work on my 70cc or 125cc bike?",
          a: `The REGO is made for motorcycles from 70cc, 125cc and 150cc to heavy bikes.${jc20 ? " It runs on 12V to 80V, and so does the LIU HJG J-C20." : " It runs on 12V to 80V."}`,
        },
        rego && { q: "Which light colours do they have?", a: "White for night riding and yellow for fog and rain." },
        shopFaq("a motorcycle LED headlight"),
      ],
    };
  },
};

/* ------------------------------------------------------------------ pages */

const buildPage = (slug: CollectionSlug): CollectionPage | null => {
  const products = collectionPageProducts(slug);
  if (products.length === 0) return null;
  const ctx = makeCtx(products);
  const copy = COPY[slug](ctx);
  const first = products[0];
  return {
    slug,
    path: collectionPath(slug),
    name: copy.name,
    h1: copy.h1,
    aboutTitle: copy.aboutTitle,
    title: `${copy.titleStem}${TITLE_BRAND}`,
    description: copy.description,
    lead: copy.lead,
    body: copy.body.filter((p): p is string => typeof p === "string" && p.length > 0),
    faqs: copy.faqs.filter((f): f is CollectionFaq => Boolean(f) && typeof f === "object"),
    products,
    minPrice: ctx.min,
    maxPrice: ctx.max,
    priceRange: ctx.range,
    image: ogImage(slug, first.images[0], `${copy.h1} at Hasnain Auto, ${address.area}, ${address.city}`),
    headMeta: copy.headMeta,
    table: copy.table,
  };
};

/** Collection pages that have live products, in menu order. A collection with none gets no page. */
export const COLLECTION_PAGES: CollectionPage[] = COLLECTION_SLUGS.map(buildPage).filter(
  (p): p is CollectionPage => p !== null
);

export const getCollectionPage = (slug: string): CollectionPage | undefined => COLLECTION_PAGES.find((p) => p.slug === slug);
