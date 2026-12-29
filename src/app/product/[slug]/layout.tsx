import type { Metadata } from "next";
import { PRODUCTS_DATA, SEAT_COVER_QUALITIES, type Product } from "@/data/products";
import { ogImage, pageMeta, TITLE_SUFFIX } from "@/config/seo";

type ProductLayoutProps = {
  children: React.ReactNode;
  params: { slug: string };
};

/*
 * Product <title> and meta description (SEO audit 8 Dec 2026, HA-10).
 * - Title: "<search name> Price in Pakistan | Hasnain Auto", at most 60 characters.
 *   The search name is the short name people type (keywords.md: "price in Pakistan",
 *   poshish, TPE, airpress for car, projector lens, car top cover), not the long
 *   product name, which stays the H1 on the page.
 * - Description: one factual line from the product data, the price(s) from the data,
 *   then fitting / COD; 120-155 characters. Prices are never typed here.
 * A product missing from SEO_COPY falls back to its own name and shortDescription.
 */
const SEO_COPY: Record<string, { name: string; lead: string }> = {
  "ktm-ai-led-headlight": {
    name: "KTM Ai LED Headlight",
    lead: "KTM Ai app-controlled LED headlight kit with 2 bulbs, 6000K white.",
  },
  "rego-racing-h4-led-headlights": {
    name: "REGO Racing H4 LED Light",
    lead: "REGO Racing H4 LED headlight bulbs, 6500K white, external drivers.",
  },
  // Projector titles say "headlight": "mini projector price in pakistan" means video
  // projectors (keywords.md). "Projector headlight(s)" is the main search; "projector lens"
  // stays in the description. "Y6 H4 Projector Lens Headlight Price in Pakistan" is over 60.
  "y6-h4-mini-projector-lens": {
    name: "Y6 H4 Projector Headlight",
    lead: "Y6 H4 mini projector lens LED headlight with a sharp cutoff, 6000K.",
  },
  "h11-mini-projector-lens-led": {
    name: "H11 Projector LED Headlight",
    lead: "H11 mini projector lens LED headlight bulbs, clean cutoff line.",
  },
  "rego-4-copper-h4-golden-box": {
    name: "REGO Racing 4 Copper H4 LED",
    lead: "REGO Racing 4-copper H4 LED headlights, 6500K, golden metal box.",
  },
  "copper-led-headlights-h4-wooden-box": {
    name: "Copper H4 LED Headlights",
    lead: "Copper-bodied, fan-cooled H4 LED headlights in a wooden box.",
  },
  // Searched in Pakistan: "liu hjg grill light", "hjg grill fog light", "hjg fog light price in pakistan" (Google
  // suggestions, 26 Dec 2026). "Projector" is in the H1 and in the description.
  "liu-hjg-projector-fog-lights-4-lens": {
    name: "LIU HJG Grill Fog Light",
    lead: "LIU HJG 4-lens projector fog lights (pair), white and yellow light.",
  },
  "liu-hjg-h-p115-3-lens-fog-light": {
    name: "LIU HJG H-P115 3 Lens Fog Light",
    lead: "LIU HJG H-P115 3 lens fog lights (pair), white, yellow, red parking light. No warranty.",
  },
  "liu-hjg-s124-3-lens-fog-light": {
    name: "LIU HJG S124 3 Lens Fog Light",
    lead: "LIU HJG S124 slim 3 lens fog lights (pair) with fan, white and yellow. No warranty.",
  },
  "liu-hjg-j-c20-bike-light": {
    name: "LIU HJG J-C20 Bike Light",
    lead: "LIU HJG J-C20 3 LED bike light (1 piece), yellow, white, flasher. No warranty.",
  },
  // Searched in Pakistan: "m8 pro led headlight price in pakistan", "m8 pro h4 led headlight (price in
  // pakistan)", "m8 pro led h11", "m8 pro led 9005" (Google suggestions, 28 Dec 2026). The socket people
  // type most (H4) is in the title, all three are in the description. No watt or lumen figure: the
  // numbers on the box are not repeated (see the product's note in products.ts). "No warranty" stays in.
  "m8-pro-led-headlight": {
    name: "M8 Pro H4 LED Headlight",
    lead: "M8 Pro LED headlight bulbs (pair) in H4, H11 or 9005. No warranty.",
  },
  "blaze-18000w-led-headlight": {
    name: "Blaze 18000W LED Headlight",
    lead: "Blaze LED headlight pair, 4 copper pipes, Canbus, about 220W real power.",
  },
  "blaze-2000-led-headlight": {
    name: "Blaze 2000 LED Headlight",
    lead: "Blaze 2000 LED headlight pair, 6500K white, H4 / H11 / 9005 / 9006.",
  },
  "4x4-led-off-road-light-bar-4-lens": {
    name: "4-Lens LED Light Bar",
    lead: "Pair of 4-lens LED off-road light bars for 4x4s, spot + flood, 12V.",
  },
  "led-off-road-light-bar-5-lens": {
    name: "5-Lens LED Light Bar",
    lead: "Pair of 5-lens LED off-road light bars for 4x4s, spot + flood, 12V.",
  },
  "rego-motorcycle-led-headlight": {
    name: "REGO Motorcycle LED Light",
    lead: "REGO super-bright motorcycle LED headlight, dual-pod projector, 12V-85V.",
  },
  "super-bright-t10-led-bulbs": {
    name: "T10 LED Bulbs (High Power)",
    lead: "High-power T10 LED wedge bulbs for parking, cabin and plate lights.",
  },
  "super-bright-led-interior-dome-lights": {
    name: "LED Interior Dome Lights",
    lead: "LED interior dome light: 4 round LED panels, adapters included.",
  },
  "premium-auto-led-interior-light-kit": {
    name: "LED Interior Light Kit",
    lead: "LED interior light kit: 2 rectangular panels, festoon adapters.",
  },
  "premium-t10-led-bulbs-ultra-bright": {
    name: "Ultra-Bright T10 LED Bulbs",
    lead: "Ultra-bright T10 (W5W) LED wedge bulbs, 12V, plug-and-play.",
  },
  "t10-led-bulbs-premium": {
    name: "Premium T10 LED Bulbs",
    lead: "Premium T10 LED bulbs for parking, number plate and cabin lights.",
  },
  "led-festoon-bulbs-31mm-21-led": {
    name: "31mm Festoon LED Bulbs",
    lead: "31mm festoon LED bulbs, 21 LEDs each, for dome, map and trunk lights.",
  },
  "premium-led-festoon-bulbs-cob": {
    name: "COB Festoon LED Bulbs",
    lead: "Festoon LED bulbs with one large COB chip each, wide bright spread.",
  },
  "premium-t10-led-canbus-bulbs-8000k": {
    name: "T10 Canbus LED Bulbs 8000K",
    lead: "Canbus error-free T10 LED bulbs, 8000K, 12V plug-and-play.",
  },
  "premium-t10-led-bulbs-ultra-bright-ceramic": {
    name: "Ceramic T10 LED Bulbs",
    lead: "T10 LED bulbs with a white ceramic body, ultra-bright, 12V.",
  },
  "t10-led-bulbs-super-bright": {
    name: "Super Bright T10 LED Bulbs",
    lead: "Super bright T10 LED bulbs, 12V plug-and-play, for parking lights.",
  },
  "led-headlight-auto-intelligent-system-v150": {
    name: "V-150 LED Headlights",
    lead: "V-150 LED headlight kit, H4 / H11 / 9005 / 9006, external drivers.",
  },
  "sh-pro-two-colour-led-headlight": {
    name: "SH Pro Two-Colour LED",
    lead: "SH Pro two-colour LED headlight, white + warm yellow, 600W.",
  },
  "rego-racing-copper-led-headlights-6500k": {
    name: "REGO Racing Copper LED",
    lead: "REGO Racing copper LED headlights, 6500K, H4 / H11 / 9005.",
  },
  "mother-6-copper-led-headlights": {
    name: "Mother 6 Copper LED Lights",
    lead: "Mother 6-copper LED headlights, 6000K, H4 / H11 / 9005 / 9006.",
  },
  "b-pro-8-copper-led-headlights": {
    name: "B PRO 8 Copper LED",
    lead: "B PRO 8-copper LED headlights, H4 / H11 / 9005 / 9006.",
  },
  "mother-led-headlights-green": {
    name: "Mother LED Lights (Green)",
    lead: "Mother green-edition LED headlights, H4 / H11 / 9005 / 9006.",
  },
  "volcano-lava-car-aroma-diffuser": {
    name: "Volcano Car Diffuser",
    lead: "Volcano lava mist car aroma diffuser and humidifier, dual-colour LED.",
  },
  "waterproof-car-top-cover": {
    name: "Waterproof Car Top Cover",
    lead: "Waterproof car top cover, parachute or fleece-lined, with driver zip.",
  },
  "oem-clip-on-airpress": {
    name: "OEM Clip-On Car Airpress",
    lead: "OEM clip-on airpress for car: 4-piece smoke-tinted door visors.",
  },
  "txr-premium-airpress": {
    name: "TXR Airpress Door Visors",
    lead: "TXR airpress door visors, injection-molded, 4-piece smoke set.",
  },
  "custom-dashboard-velvet-mat": {
    name: "Velvet Dashboard Mat",
    lead: "Black velvet dashboard mat (cover), laser-cut for AC vents, non-slip.",
  },
  "flexible-magnetic-window-curtains": {
    name: "Car Window Curtains (Mesh)",
    lead: "Car window curtains: dark mesh sunshades, spring-steel frames, set of 4.",
  },
  "aura-retractable-roller-curtains": {
    name: "Aura Roller Car Sunshades",
    lead: "Aura retractable roller sunshades for side windows, 2-piece set.",
  },
  "5d-all-weather-floor-mats": {
    name: "5D Car Floor Mats",
    lead: "5D molded deep-dish floor mats, waterproof, with driver heel pad.",
  },
  "tp-all-weather-floor-mats": {
    name: "TPE Car Floor Mats",
    lead: "TPE floor mats: heavy-duty thermoplastic elastomer, deep-dish.",
  },
  "poshish-plain-premium-pp": {
    name: "PP Plain Premium Poshish",
    lead: "PP plain leatherite poshish (seat covers), 5-year warranty.",
  },
  "poshish-leatherite-9-panel-lr9": {
    name: "LR9 Leatherite Poshish",
    lead: "LR9 9-panel leatherite poshish (seat covers), 5-year warranty.",
  },
  "poshish-diamond-stitch-8-st8": {
    name: "St8 Diamond Stitch Poshish",
    lead: "St8 diamond stitch poshish (seat covers), 5-year warranty.",
  },
  "poshish-diamond-stitch-27-st27": {
    name: "St27 Diamond Stitch Poshish",
    lead: "St27 27-panel diamond poshish (seat covers), 5-year warranty.",
  },
  "poshish-nappa-style-3-ns3": {
    name: "NS3 Nappa Style Poshish",
    lead: "NS3 nappa-style poshish (seat covers), 5-year warranty.",
  },
};

const TITLE_MAX = 60 - TITLE_SUFFIX.length;
const DESC_MAX = 155;

const rs = (n: number) => `Rs ${n.toLocaleString("en-PK")}`;

/** Same rule as the product page: free fitting + beam calibration only on car headlight kits. */
const isHeadlightKit = (p: Product) =>
  p.category === "led-lights" && p.subcategory === "Headlight LEDs" && p.specifications?.Type !== "Motorcycle headlight";

function seoTitle(product: Product): string {
  const name = SEO_COPY[product.slug]?.name ?? product.name;
  const withPrice = `${name} Price in Pakistan`;
  return withPrice.length <= TITLE_MAX ? withPrice : name;
}

function seoDescription(product: Product): string {
  const lead = SEO_COPY[product.slug]?.lead ?? (product.shortDescription || product.name).replace(/\s+/g, " ").trim();
  // Poshish has two prices per set (hatchback / sedan); show both, as on the page. SUV / 4x4 is quoted on WhatsApp.
  const posh = product.isSeatCover ? SEAT_COVER_QUALITIES.find((q) => q.productSlug === product.slug) : undefined;
  const amount = posh
    ? `${rs(posh.hatchbackPrice)} hatchback, ${rs(posh.sedanPrice)} sedan`
    : rs(product.salePrice || product.price);
  const prices = [`Price in Pakistan: ${amount}.`, `${amount}.`];
  // Longest first. Poshish is made at the Saddar workshop (footer, PoshishBand); headlight
  // kits get free fitting + beam calibration there (product page); perfumes need no fitting.
  const tails = posh
    ? ["Made and fitted in Saddar, Rawalpindi. COD across Pakistan.", "Fitted in Saddar, Rawalpindi. COD across Pakistan.", "COD across Pakistan."]
    : isHeadlightKit(product)
      ? ["Free fitting in Saddar, Rawalpindi. COD across Pakistan.", "Free fitting in Saddar. COD across Pakistan.", "COD across Pakistan."]
      : product.category === "car-perfumes"
        ? ["COD across Pakistan or pick up in Saddar, Rawalpindi.", "COD across Pakistan."]
        : ["Fitting in Saddar, Rawalpindi or COD across Pakistan.", "Fitting in Saddar or COD across Pakistan.", "COD across Pakistan."];
  // The first combination within 155 characters wins: the full price line and the
  // longest tail first, then the short price line, then shorter tails.
  for (const tail of tails) {
    for (const price of prices) {
      const text = `${lead} ${price} ${tail}`;
      if (text.length <= DESC_MAX) return text;
    }
  }
  return `${lead} ${prices[1]}`;
}

// Pre-render every product page at build time (needed for the static export).
export function generateStaticParams() {
  return PRODUCTS_DATA.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const product = PRODUCTS_DATA.find((p) => p.slug === params.slug);

  if (!product) {
    return { title: "Product Not Found" };
  }

  const title = seoTitle(product);
  const meta = pageMeta({
    title,
    description: seoDescription(product),
    path: `/product/${params.slug}/`,
    image: product.images[0] ? ogImage(product.slug, product.images[0], product.name) : undefined,
  });

  return {
    ...meta,
    keywords: [
      product.name,
      title,
      `${SEO_COPY[product.slug]?.name ?? product.name} Rawalpindi`,
      ...(product.brand ? [product.brand] : []),
      product.subcategory || product.category.replace(/-/g, " "),
      "Hasnain Auto Decoration",
      "Saddar Rawalpindi",
      "Cash on Delivery Pakistan",
    ],
  };
}

export default function ProductLayout({ children }: ProductLayoutProps) {
  return children;
}
