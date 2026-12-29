export type ProductCategory =
  | "seat-covers"
  | "led-lights"
  | "floor-mats"
  | "exterior-accessories"
  | "mobile-holders"
  | "combo-deals";

export interface CategoryInfo {
  id: ProductCategory;
  slug: ProductCategory;
  name: string;
  description: string;
  shortDesc: string;
  itemCount: string;
  image: string;
  isHero?: boolean;
  subcategories: string[];
  hidden?: boolean;
}

export const CATEGORIES_DATA: CategoryInfo[] = [
  {
    id: "seat-covers",
    slug: "seat-covers",
    name: "Custom Poshish",
    description: "Custom-made seat covers with original fitting – 5-year warranty",
    shortDesc: "Hand-stitched custom seat covers for any car. Original fitting, 5-year warranty on stitching.",
    itemCount: "5 Tiers",
    image: "/images/poshish/real-stitching-closeup.jpg",
    isHero: true,
    subcategories: ["Plain Premium", "Leatherite 9-Panel", "Diamond Stitch", "Nappa Style"],
  },
  {
    id: "led-lights",
    slug: "led-lights",
    name: "LED & Projector Lights",
    description: "Headlights, fog lights & ambient lighting",
    shortDesc: "Headlights, fog lights, laser mini pods & interior ambient lighting.",
    itemCount: "High-Output LEDs",
    image: "/images/products/rego-racing-ai-hero.jpg",
    isHero: false,
    subcategories: ["Headlight LEDs", "Fog Lights", "Interior Lighting"],
  },
  {
    id: "floor-mats",
    slug: "floor-mats",
    name: "Floor & TPE Mats",
    description: "5D molded, simple mats & full protection TPE mats",
    shortDesc: "5D deep-dish all-weather molded mats and indestructible TPE floor liners.",
    itemCount: "Complete Coverage",
    image: "/images/products/7d-floor-mats-premium.jpg",
    isHero: false,
    subcategories: ["Floor Mats", "All-Weather Mats", "5D Mats", "TPE Mats"],
  },
  {
    id: "exterior-accessories",
    slug: "exterior-accessories",
    name: "Exterior Accessories",
    description: "Car top covers, air press & sun protection",
    shortDesc: "Waterproof car top covers, aerodynamic air press visors, dashboard mats & sunshades.",
    itemCount: "Road Protection",
    image: "/images/products/top-cover-real-civic.jpg",
    isHero: false,
    subcategories: ["Car Top Covers", "Air Press", "Dashboard Mats", "Sunshades & Curtains", "Exterior Protection", "Mud Flaps"],
  },
  {
    id: "mobile-holders",
    slug: "mobile-holders",
    name: "Mobile Holders & Key Covers",
    description: "Dashboard holders & premium key covers",
    shortDesc: "Precision CNC magnetic mounts and handcrafted genuine leather key covers.",
    itemCount: "Daily Essentials",
    image: "/images/products/universal-mobile-holder.jpg",
    isHero: false,
    subcategories: ["Phone Mounts", "Key Covers", "Car Gadgets"],
  },
  {
    id: "combo-deals",
    slug: "combo-deals",
    name: "Combo Deals",
    description: "Bundle & save on complete car upgrades",
    shortDesc: "Discounted interior upgrades pairing tailored seat covers with floor mats.",
    itemCount: "Special Value",
    image: "/images/products/seat-cover-floor-mat-combo.jpg",
    isHero: false,
    subcategories: ["Bundles", "Interior Combos", "Saver Packages"],
  },
];

export interface SeatCoverQuality {
  id: string;
  label: string;
  description: string;
  /** The poshish product (slug) this grade belongs to. */
  productSlug: string;
  /** The shop's two prices per set (owner's price list, 2026-12-01): Alto / hatchback and sedan. */
  hatchbackPrice: number;
  sedanPrice: number;
}

// Two real prices per grade, nothing else: the earlier per-model size
// multipliers were guesses and quoted wrong prices (owner decision 2026-12-08:
// show both prices). Bigger cars are quoted on WhatsApp.
export const SEAT_COVER_QUALITIES: SeatCoverQuality[] = [
  { id: "PP", label: "PP", description: "Plain Premium Leatherite", productSlug: "poshish-plain-premium-pp", hatchbackPrice: 9000, sedanPrice: 10000 },
  { id: "LR9", label: "LR9", description: "Leatherite 9-Panel", productSlug: "poshish-leatherite-9-panel-lr9", hatchbackPrice: 10500, sedanPrice: 14500 },
  { id: "ST8", label: "ST8", description: "Diamond Stitch 8-Panel", productSlug: "poshish-diamond-stitch-8-st8", hatchbackPrice: 13000, sedanPrice: 18500 },
  { id: "ST27", label: "ST27", description: "Diamond Stitch 27-Panel", productSlug: "poshish-diamond-stitch-27-st27", hatchbackPrice: 14500, sedanPrice: 21500 },
  { id: "NS3", label: "NS3", description: "Nappa Style 3 Premium", productSlug: "poshish-nappa-style-3-ns3", hatchbackPrice: 16500, sedanPrice: 25000 },
];

// "suv" has no shop price: SUV and 4x4 sets are quoted on WhatsApp (owner decision 2026-12-08).
export type PoshishCarSize = "hatchback" | "sedan" | "suv";
/** The sizes that have a price. poshishPrice only takes these, so "suv" can never get a made-up number. */
export type PoshishPricedSize = Exclude<PoshishCarSize, "suv">;
export const POSHISH_CAR_SIZES: { id: PoshishCarSize; label: string; examples: string }[] = [
  { id: "hatchback", label: "Hatchback", examples: "Alto, Cultus, WagonR, Swift, Vitz" },
  { id: "sedan", label: "Sedan", examples: "Corolla, Civic, City, Yaris" },
  { id: "suv", label: "SUV / 4x4", examples: "Fortuner, Hilux, Prado, Sportage, Tucson, H6" },
];
export const poshishPrice = (q: SeatCoverQuality, size: PoshishPricedSize) =>
  size === "hatchback" ? q.hatchbackPrice : q.sedanPrice;
export const poshishGradeFor = (productSlug: string) => SEAT_COVER_QUALITIES.find((q) => q.productSlug === productSlug);
/** Hatchbacks in the vehicle list (src/data/vehicles.ts model names). Every other saved car starts on Sedan. */
export const POSHISH_HATCHBACK_MODELS = [
  "Alto", "New Alto 660cc", "Cultus", "New Cultus", "Old Cultus", "Swift", "Wagon R", "Mehran", "Khyber",
  "Vitz", "Passo", "Aqua", "Picanto",
];
/** SUVs, 4x4s and pickups in the vehicle list (src/data/vehicles.ts model names). These start on SUV / 4x4. */
export const POSHISH_SUV_MODELS = [
  "Fortuner", "Hilux", "Hilux Revo", "Hilux Vigo", "Prado", "Land Cruiser V8", "BR-V", "Vezel / HR-V",
  "Sportage", "Stonic", "Sorento", "Tucson", "Santa Fe", "Oshan X7", "H6", "Jolion", "T9", "S07", "HS",
  "ZS / ZS EV", "X70",
];
export const poshishSizeForModel = (model?: string): PoshishCarSize => {
  const m = model?.trim().toLowerCase();
  if (!m) return "sedan";
  if (POSHISH_HATCHBACK_MODELS.some((x) => x.toLowerCase() === m)) return "hatchback";
  if (POSHISH_SUV_MODELS.some((x) => x.toLowerCase() === m)) return "suv";
  return "sedan";
};

export interface CoverColor {
  color: string;
  hex: string;
  surcharge: number;
}

export const COVER_COLORS: CoverColor[] = [
  { color: "Black", hex: "#18181b", surcharge: 0 },
  { color: "Grey", hex: "#4b5563", surcharge: 0 },
  { color: "Beige", hex: "#d2b48c", surcharge: 0 },
  { color: "Brown", hex: "#5c3d28", surcharge: 0 },
  { color: "Mustard", hex: "#d97706", surcharge: 500 },
  { color: "Maroon", hex: "#831843", surcharge: 500 },
];

export interface VehicleCompatibility {
  universal: boolean;
  makes?: string[];
  models?: string[];
  years?: number[];
  note?: string;
}

export interface ProductVariant {
  name: string;
  options: string[];
}

export interface Product {
  id: string;
  productNumber?: number;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  category: string;
  subcategory?: string;
  basePrice: number;
  price: number;
  salePrice?: number;
  originalPrice?: number;
  badge?: string;
  isSeatCover?: boolean;
  isFeatured?: boolean;
  featured?: boolean;
  bestSeller?: boolean;
  inStock: boolean;
  stock?: boolean;
  brand?: string;
  // No product carries a rating (owner's decision, 25 Dec 2026). Keep both at 0 until a
  // product has real reviews shown on its own page. The shop's Google rating is a different
  // thing: it lives in src/config/business.ts (reviews).
  rating: number;
  reviewCount: number;
  images: string[];
  video?: string;
  features: string[];
  specifications: { [key: string]: string };
  vehicleCompatibility: VehicleCompatibility;
  variants?: ProductVariant[];
  relatedSlugs: string[];
  warranty?: string;
  hidden?: boolean;
}

export const PRODUCTS_DATA: Product[] = [
  {
    id: "ktm-ai-led-headlight",
    productNumber: 1,
    name: "KTM Ai LED Headlight",
    slug: "ktm-ai-led-headlight",
    shortDescription: "App-controlled LED headlight kit: 2 bulbs (one pair) with external drivers.",
    description: `Smart Lighting at Your Fingertips! Control Brightness & Color Temperatures Directly from Your Smartphone.

Step into the future of automotive lighting with the KTM Ai Smart LED Headlight Kit. Designed for drivers who want total control over their road visibility in all weather conditions, these intelligent bulbs connect seamlessly to your smartphone (iOS & Android) via Bluetooth. Switch effortlessly between crisp white light for clear highway nights and warm yellow tones for heavy fog and rain — all with a single tap on the mobile app.

Key Features & Smart Technology:
- Smart Bluetooth App Control (iOS & Android): Scan the QR code to download the dedicated app and customize lighting modes, brightness levels, and color temperatures right from your phone.
- All-Weather Multi-Color Dimming: Adapt instantly to changing weather — use 6000K–6500K Pure White for maximum clarity on dark roads, or switch to 3000K–4300K Warm Yellow to cut through thick winter fog, smog, and rain.
- High-Intensity Automotive LED Chips: Engineered with precision-aligned CSP chips that produce a dense, wide beam pattern with zero dark spots.
- Turbo Finned Aluminum Cooling System: Heavy-duty aviation aluminum heatsink with radial cooling fins and a high-speed silent fan prevents overheating and maximizes bulb lifespan.
- External Intelligent CANBUS Driver: Comes with an external metallic control driver and braided cables to guarantee stable power, zero flickering, and error-free compatibility on modern vehicles.
- A Separate Kit for Each Socket: Sold in H4, H11, 9005 (HB3) or 9006 (HB4). Choose the socket your car uses. One box holds 2 bulbs (one pair) for a direct plug-and-play installation.`,
    category: "led-lights",
    subcategory: "Headlight LEDs",
    basePrice: 7500,
    price: 7500,
    inStock: true,
    brand: "KTM",
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/ktm-ai-led-headlight-1.jpg", "/images/products/ktm-ai-led-headlight-2.jpg", "/images/products/ktm-ai-led-headlight-3.jpg", "/images/products/ktm-ai-led-headlight-4.jpg", "/images/products/ktm-ai-led-headlight-5.jpg", "/images/products/ktm-ai-led-headlight-6.jpg", "/images/products/ktm-ai-led-headlight-7.jpg", "/images/products/ktm-ai-led-headlight-8.jpg", "/images/products/ktm-ai-led-headlight-9.jpg", "/images/products/ktm-ai-led-headlight-10.jpg"],
    features: ["App control (QR + App Store)", "2 bulbs (one pair) + external drivers", "6000K white light", "Plug-and-play"],
    specifications: {"Socket": "H4 / H11 / 9005 / 9006", "Colour Temperature": "6000K", "Control": "Mobile app"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: [],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "rego-racing-h4-led-headlights",
    productNumber: 2,
    name: "REGO Racing H4 LED Headlights",
    slug: "rego-racing-h4-led-headlights",
    shortDescription: "REGO Racing H4 LED headlight bulbs, 6500K white.",
    description: `Built for Performance! Extreme Long-Range Brightness, Heavy-Duty Cooling, and Rugged Braided Durability.

Unleash maximum road visibility on dark highways and city streets with the REGO Racing H4 LED Headlight Kit. Engineered for drivers who demand racing-grade reliability and intense illumination, these dual-beam bulbs feature elongated high-output LED strips on both sides for a wide, penetrating 6000K–6500K Crystal White beam. Housed in a rugged gunmetal aluminum body with heavy-duty braided cables and external control drivers, this kit is built to handle Pakistan's toughest road and weather conditions.

Key Features & Engineering:
- High-Intensity Dual-Sided LED Chips: Precision-placed high-output LED strips deliver a sharp, focused High and Low beam pattern with zero dark spots.
- Gunmetal Finned Aluminum Heatsink & Turbo Fan: Thick radial cooling fins paired with a high-speed silent fan rapidly dissipate heat, ensuring consistent brightness on long night drives.
- External Metal Control Drivers: Dedicated metallic driver boxes regulate voltage fluctuations, preventing flickering and protecting the LED chips.
- Heavy-Duty Braided Wiring Harness: Wrapped in a tough black-and-yellow woven sleeve to resist engine bay heat, abrasion, and moisture.
- True Plug-and-Play 3-Pin H4 Connector: Direct OEM 3-pin H4 plug design allows quick, hassle-free installation with zero wire cutting.
- Protective Hard Carrying Case: Comes packed in a durable black hard case with foam cushioning for safe storage and guaranteed genuine quality.`,
    category: "led-lights",
    subcategory: "Headlight LEDs",
    basePrice: 8500,
    price: 8500,
    inStock: true,
    brand: "REGO Racing",
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/rego-racing-h4-led-headlights-1-new2026.jpg", "/images/products/rego-racing-h4-led-headlights-2-new2026.jpg", "/images/products/rego-racing-h4-led-headlights-3-new2026.jpg", "/images/products/rego-racing-h4-led-headlights-4-new2026.jpg", "/images/products/rego-racing-h4-led-headlights-5-new2026.jpg", "/images/products/rego-racing-h4-led-headlights-6-new2026.jpg"],
    features: ["6500K white light", "External drivers", "Plug-and-play H4"],
    specifications: {"Socket": "H4", "Colour Temperature": "6500K"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: ["rego-4-copper-h4-golden-box", "rego-racing-copper-led-headlights-6500k"],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "y6-h4-mini-projector-lens",
    productNumber: 3,
    name: "Y6 H4 LED Mini Projector Lens",
    slug: "y6-h4-mini-projector-lens",
    shortDescription: "Y6 H4 mini projector-lens LED bulbs with a sharp cutoff line.",
    description: `The Best-Selling H4 Mini Projector! Unbeatable Low-Beam Cut-Off & Long-Range High-Beam Power.

Experience a massive upgrade in night-driving clarity without opening or modifying your headlight housing! The Y6 H4 Mini LED Projector Lens Kit is engineered specifically for H4 reflector headlights, combining a precision optical glass projector lens for the low beam with high-intensity LED chips for a powerful, far-reaching high beam. Say goodbye to scattered light and dark spots — drive with a crisp, luxury-car beam pattern that keeps the road bright and oncoming drivers glare-free.

Key Features & Engineering:
- Built-In Optical Mini Projector Lens (Low Beam): Delivers a clean, wide, and razor-sharp Z-shaped/flat cut-off line that illuminates the road evenly without blinding oncoming traffic.
- Dedicated High-Beam Reflector & LED Chips: Switches instantly to a super-bright, long-throw high beam for dark highways and motorways.
- High-Power Automotive LED Chips: Produces intense 6000K Crystal White light that cuts through darkness and improves sign visibility.
- Aviation Aluminum Heatsink & Turbo Cooling: Heavy-duty black anodized finned aluminum body with a built-in silent cooling fan ensures rapid heat dissipation and long-lasting reliability.
- External Intelligent Driver & 3-Pin H4 Plug: Equipped with an external current-stabilizing driver box and direct 3-pin H4 connector for true Plug-and-Play installation — zero wire cutting required.
- Left-Hand Drive (LHD) / Right-Hand Drive (RHD) Precision: Engineered specifically for standard H4 reflector bowls with an adjustable locking collar for perfect beam alignment.`,
    category: "led-lights",
    subcategory: "Headlight LEDs",
    basePrice: 8000,
    price: 8000,
    inStock: true,
    brand: "Y6",
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/y6-h4-mini-projector-lens-1.jpg", "/images/products/y6-h4-mini-projector-lens-2.jpg", "/images/products/y6-h4-mini-projector-lens-3.jpg", "/images/products/y6-h4-mini-projector-lens-4.jpg", "/images/products/y6-h4-mini-projector-lens-5.jpg", "/images/products/y6-h4-mini-projector-lens-6.jpg"],
    features: ["Mini projector lens", "Sharp cutoff line, no glare", "Hi/Lo beam in one bulb", "6000K white"],
    specifications: {"Socket": "H4", "Colour Temperature": "6000K"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: [],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "h11-mini-projector-lens-led",
    productNumber: 4,
    name: "H11 Mini Projector Lens LED",
    slug: "h11-mini-projector-lens-led",
    shortDescription: "H11 single-beam mini projector-lens LED bulbs (Smart Kit 2022).",
    description: `Projector-Grade Precision Without the Hassle! Crisp Cut-Off Line, Zero Glare, and 80% Upgraded Brightness.

Transform your car's standard reflector headlights into a high-end projector setup in minutes! The H11 Single Beam Mini Projector Lens LED Kit is engineered with a built-in optical convex lens that focuses light directly onto the road ahead. Unlike regular LED bulbs that scatter light in reflector housings, this mini projector delivers a razor-sharp horizontal cut-off line — giving you maximum visibility at night without blinding oncoming drivers.

Key Features & Specifications:
- Built-In Mini Projector Lens: Precision optical glass lens creates a wide, uniform, and focused beam pattern with zero dark spots.
- 6x High-Brightness CSP LED Chips: Equipped with 6 premium automotive-grade CSP chips per bulb, delivering up to 80% upgraded brightness over standard halogen bulbs.
- Anti-Glare Sharp Cut-Off Line: Engineered specifically for reflector headlights and fog lamps to keep light strictly on the road and out of oncoming drivers' eyes.
- Smart Kit External Driver & Braided Cables: Features an intelligent external control box ("Smart Kit") paired with heat-resistant braided wiring for stable voltage, instant start-up, and flicker-free performance.
- Aviation-Grade Aluminum Heatsink: Finned aluminum body with a built-in turbo cooling system rapidly dissipates heat for long-lasting durability.
- True Plug-and-Play H11 Fitment: Compact mini-lens design fits directly into standard H11/H8/H9 sockets without needing to open or modify your headlight housing.`,
    category: "led-lights",
    subcategory: "Headlight LEDs",
    basePrice: 7500,
    price: 7500,
    inStock: true,
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/h11-mini-projector-lens-led-1.jpg", "/images/products/h11-mini-projector-lens-led-2.jpg", "/images/products/h11-mini-projector-lens-led-3.jpg", "/images/products/h11-mini-projector-lens-led-4.jpg", "/images/products/h11-mini-projector-lens-led-5.jpg"],
    features: ["Mini projector lens", "Clean cutoff line", "Single beam", "Plug-and-play H11"],
    specifications: {"Socket": "H11"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: [],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "rego-4-copper-h4-golden-box",
    productNumber: 5,
    name: "REGO Racing 4 Copper H4 LED Headlights (Golden Box)",
    slug: "rego-4-copper-h4-golden-box",
    shortDescription: "REGO 4-copper H4 LED bulbs in the premium golden metal box.",
    description: `Unrivaled Quad-Copper Cooling & Racing-Grade Brilliance in an Exclusive Golden Metal Box!

Command the road at night with the flagship REGO Racing 4-Copper Pipe H4 LED Headlight Kit, presented in a signature Golden Metal Tin Box. Engineered for drivers who want maximum lumen output without overheating or dimming on long journeys, these bulbs feature four vacuum-sealed copper heat pipes paired with a gold-anodized turbo cooling body. Delivering a razor-sharp, ultra-bright 6000K–6500K Crystal White beam, they turn pitch-black highways into crystal-clear driving lanes.

Key Features & Engineering:
- 4x Quad-Copper Heat Dissipation Pipes: Four pure copper thermal tubes rapidly pull heat away from the high-power LED chips, maintaining 100% peak brightness even during hours of continuous night driving.
- Gold-Anodized Aluminum Heatsink & Turbo Fan: Precision-milled golden cooling fins combined with a high-speed silent turbo fan ensure superior thermal management and extended bulb lifespan.
- High-Intensity Dual-Beam LED Chips (H4): Produces a wide, focused Low Beam with a clean cut-off and an ultra-long-throw High Beam for dark motorways.
- External Golden CANBUS Control Driver: Dedicated metallic driver box stabilizes voltage fluctuations, prevents dashboard error codes, and eliminates flickering.
- Heavy-Duty Red & Black Braided Wiring: Heat-resistant woven cable sleeve protects against engine bay heat, vibration, and moisture.
- True Plug-and-Play 3-Pin H4 Fitment: Direct OEM 3-pin H4 connector allows fast, damage-free installation with zero wire cutting.
- Signature Golden Metal Storage Box: Packed in an embossed, foam-lined golden collector's box guaranteeing authentic REGO Racing quality.`,
    category: "led-lights",
    subcategory: "Headlight LEDs",
    basePrice: 11500,
    price: 11500,
    inStock: true,
    brand: "REGO Racing",
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/rego-4-copper-h4-golden-box-1.jpg", "/images/products/rego-4-copper-h4-golden-box-2.jpg", "/images/products/rego-4-copper-h4-golden-box-3.jpg", "/images/products/rego-4-copper-h4-golden-box-4.jpg", "/images/products/rego-4-copper-h4-golden-box-5.jpg", "/images/products/rego-4-copper-h4-golden-box-6.jpg"],
    features: ["4 copper tubes", "6500K white light", "Premium metallic box", "Plug-and-play H4"],
    specifications: {"Socket": "H4", "Colour Temperature": "6500K"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: ["rego-racing-h4-led-headlights", "rego-racing-copper-led-headlights-6500k"],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "copper-led-headlights-h4-wooden-box",
    productNumber: 6,
    name: "Copper LED Headlights H4 (Wooden Box)",
    slug: "copper-led-headlights-h4-wooden-box",
    shortDescription: "Copper-bodied H4 LED headlights in a premium wooden presentation box.",
    description: `Turn Night into Day! Experience Unmatched Brightness, Zero Overheating, and Luxury Craftsmanship.

Upgrade your driving safety and give your car a bold, modern look with our flagship Quad-Copper Pipe LED Headlight Kit presented in an exclusive Luxury Wooden Gift Box. Engineered for automotive enthusiasts who refuse to compromise on visibility, these bulbs deliver a razor-sharp, pure white beam that cuts through pitch-black roads, rain, and fog without blinding oncoming traffic.

Key Features & Engineering:
- 4x Vacuum Copper Heat Pipes: Built with advanced quad-copper heat-conducting tubes that instantly pull heat away from the high-power LED chips, ensuring consistent maximum brightness without dimming.
- Heavy-Duty Zinc Alloy Body: Precision-crafted zinc alloy housing offers superior durability, shock resistance, and sleek metallic aesthetics.
- High-Speed Aluminum Turbo Fan: Integrated silent aluminum cooling fan works alongside the copper pipes to maintain optimal operating temperatures even on long highway drives.
- Intelligent External CANBUS Driver: Comes with a dedicated metallic control box to ensure stable current, zero flickering, and error-free installation on modern vehicles.
- Focused Beam Pattern (H4 Dual-Beam Design): Features precision-aligned high-intensity LED chips that replicate halogen filament positioning for a clean cut-off line and wide road coverage.
- 1-Year Hassle-Free Replacement Warranty: Buy with complete peace of mind — backed by Hasnain Auto Decoration Accessories with a full 1-year replacement guarantee.`,
    category: "led-lights",
    subcategory: "Headlight LEDs",
    basePrice: 15500,
    price: 15500,
    inStock: true,
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/copper-led-headlights-h4-wooden-box-1.jpg", "/images/products/copper-led-headlights-h4-wooden-box-2.jpg", "/images/products/copper-led-headlights-h4-wooden-box-3.jpg", "/images/products/copper-led-headlights-h4-wooden-box-4.jpg", "/images/products/copper-led-headlights-h4-wooden-box-5.jpg", "/images/products/copper-led-headlights-h4-wooden-box-6.jpg"],
    features: ["Copper body, fan-cooled", "External driver", "Premium wooden box", "Plug-and-play H4"],
    specifications: {"Socket": "H4"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: [],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "liu-hjg-projector-fog-lights-4-lens",
    productNumber: 41,
    name: "LIU HJG Projector Fog Lights, 4-Lens (Pair)",
    slug: "liu-hjg-projector-fog-lights-4-lens",
    shortDescription: "Pair of LIU HJG fog lights with 4 projector lenses in each: white, yellow or both, fitted behind the front grille.",
    // Facts: read off the light, its box and warranty card, and said by the shop on camera (22 Dec 2026).
    // Watts, IP rating and voltage are what the maker prints on the box; nobody here measured them.
    description: `The LIU HJG 4-lens is our signature fog light. You get two lights, and each one has four projector lenses that give white light, yellow light, or both at the same time.

White, Yellow or Both:
- White for clear nights and dark highways.
- Yellow for fog, smog and rain.
- Both together when you want the two at once.
Each light also has a high beam and a dipper (low beam). Use the dipper when a car is coming towards you.

Grill Light or Fog Light?
It is both. People call it a grill light because it sits behind the front grille, so it suits almost any car with enough room there. The brackets and the plug-in wiring come in the box, and we fit the pair without cutting the car or its wires.

Is This the Small HJG Light for Bikes?
No. This is the big 4-lens light for cars, and the price is for two lights. For a motorcycle, look at our small LIU HJG J-C20 bike light.

Is It Waterproof?
The maker's box says IP68 waterproof.

Fitting at Our Saddar Shop:
Fitting is available at our shop in Saddar, Rawalpindi, which is open every day. Bring your car with you and we fit the pair there.

Ordering from Another City?
We send the pair across Pakistan with cash on delivery. Check that there is free space behind your grille before you order, or ask us on WhatsApp with your car's model.

What's in the Box?
- 2 LIU HJG fog lights, 4 lenses in each
- 2 plug-in wiring units
- Two types of mounting brackets with bolts
- Warranty card`,
    category: "led-lights",
    subcategory: "Fog Lights",
    basePrice: 22500,
    price: 22500,
    inStock: true,
    brand: "LIU HJG",
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/liu-hjg-projector-fog-lights-1.jpg", "/images/products/liu-hjg-projector-fog-lights-2.jpg", "/images/products/liu-hjg-projector-fog-lights-3.jpg", "/images/products/liu-hjg-projector-fog-lights-4.jpg", "/images/products/liu-hjg-projector-fog-lights-5.jpg", "/images/products/liu-hjg-projector-fog-lights-6.jpg"],
    features: ["Pair: 2 lights, 4 projector lenses in each", "White, yellow or both together", "High beam and dipper (low beam)", "4 cooling fans built into each light", "Brackets and plug-in wiring in the box"],
    specifications: {"Model": "LIU HJG H-P116", "Sold As": "Pair (2 lights)", "Lenses": "4 projector lenses in each light", "Light Colours": "White, yellow, or both", "Beam": "High beam and dipper (low beam)", "Cooling": "4 built-in fans in each light", "Maker's Box Rating": "240W, IP68 waterproof", "Voltage": "DC 12V to 80V", "Fitting Place": "Behind the front grille"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: ["liu-hjg-h-p115-3-lens-fog-light", "liu-hjg-s124-3-lens-fog-light", "led-off-road-light-bar-5-lens", "4x4-led-off-road-light-bar-4-lens"],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "m8-pro-led-headlight",
    productNumber: 42,
    name: "M8 Pro LED Headlight (Pair)",
    slug: "m8-pro-led-headlight",
    shortDescription: "M8 Pro LED headlight bulbs for cars in H4, H11 or 9005: our lowest-priced kit, 2 bulbs with a driver each. No warranty.",
    // Facts: said by the shop on camera and seen on the box and the bulb (26 Dec 2026). Price: the owner, 28 Dec 2026.
    // The big numbers on the box are marketing figures: do not repeat them as watts or lumens.
    description: `The M8 Pro is a budget LED headlight for cars, sold as a pair of bulbs in H4, H11 or 9005. It is our lowest-priced car headlight kit, and it still comes with a separate driver (ballast) for each bulb.

Does It Have a Warranty?
No. At this price the M8 Pro comes without a warranty. Most of our other LED headlights have a 1-year replacement warranty.

Which Sockets Are Available?
H4, H11 and 9005. Each socket is a separate kit, so tell us which one your car uses. One H4 pair gives low and high beam. An H11 or 9005 pair does one beam, low or high.

How Many Watts Is the M8 Pro?
We give no watt figure for the M8 Pro: the number on the box is the maker's rating.

Not Sure About Your Socket?
Send us your car's model and year on WhatsApp and we check it before we send the kit.

Fitting at Our Saddar Shop:
Bring your car to our shop in Saddar, Rawalpindi. We fit the bulbs and set the beam so it does not trouble other drivers.

What's in the Box?
- 2 LED bulbs (one pair)
- 2 drivers, one for each bulb`,
    category: "led-lights",
    subcategory: "Headlight LEDs",
    basePrice: 2700,
    price: 2700,
    inStock: true,
    brand: "M8 Pro",
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/m8-pro-h11-led-headlight-two-sets.jpg", "/images/products/m8-pro-h11-led-bulb-real-photo.jpg", "/images/products/m8-pro-h11-led-headlight-lights-on.jpg", "/images/products/m8-pro-led-headlight-box-front.jpg"],
    features: ["Lowest price in our car headlight range", "Separate driver (ballast) for each bulb", "Finned cooling base", "One box = 2 bulbs (one pair)", "No warranty at this price"],
    specifications: {"Socket": "H4 / H11 / 9005", "Sold As": "Pair (2 bulbs)", "Driver": "Separate driver for each bulb", "Cooling": "Finned base", "Warranty": "No warranty"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: ["ktm-ai-led-headlight", "sh-pro-two-colour-led-headlight", "blaze-18000w-led-headlight"],
  },
  {
    id: "blaze-18000w-led-headlight",
    productNumber: 43,
    name: "Blaze 18000W LED Headlight (Pair)",
    slug: "blaze-18000w-led-headlight",
    shortDescription: "Blaze LED headlight kit with 4 copper pipes and Canbus, about 220W real power, in a metal carry case.",
    // Facts: said by the shop on camera (26 Dec 2026): real power 220W, 4 copper pipes, Korean chip, Canbus, 1-year warranty.
    // 6000K and DC 12V/24V: read off the label on the cable. Price and sockets: the owner, 28 Dec 2026.
    description: `The Blaze is one of the strongest headlight kits on our shelf, and it comes in a blue metal carry case.

18000W on the Box, About 220W in Real Life:
We tell you this openly: 18000W is only the figure printed on the box. The real power is about 220W.

Four Copper Pipes:
Strong LEDs get hot. Four copper pipes inside the bulb carry the heat to the finned base, away from the Korean LED chips.

Canbus for Newer Cars:
Some newer cars show a bulb error on the dashboard after an LED change. The Blaze has Canbus built in to prevent that. Tell us your car's model and year and we check it first.

Which Sockets Are Available?
H4, H11, 9005 and 9006. Each socket is a separate kit. One H4 pair gives low and high beam. The other sockets do one beam, low or high.

Fitting at Our Saddar Shop:
Bring your car to our shop in Saddar, Rawalpindi. We fit the kit and set the beam there. For other cities we send it with cash on delivery.

What's in the Case?
- 2 LED bulbs (one pair)
- 2 drivers
- Instruction card`,
    category: "led-lights",
    subcategory: "Headlight LEDs",
    basePrice: 13500,
    price: 13500,
    inStock: true,
    brand: "Blaze",
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/blaze-18000w-led-headlight-pair.jpg", "/images/products/blaze-18000w-led-headlight-lit.jpg", "/images/products/blaze-18000w-led-headlight-chip.jpg", "/images/products/blaze-18000w-led-headlight-case.jpg", "/images/products/blaze-18000w-led-headlight-box.jpg"],
    features: ["About 220W real power (box says 18000W)", "4 copper pipes for cooling", "Canbus built in", "Korean LED chips, 6000K white", "Metal carry case"],
    specifications: {"Socket": "H4 / H11 / 9005 / 9006", "Sold As": "Pair (2 bulbs, 2 drivers)", "Real Power": "About 220W", "Maker's Box Rating": "18000W", "Colour Temperature": "6000K", "Voltage": "DC 12V / 24V", "Cooling": "4 copper pipes and finned base"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: ["mother-6-copper-led-headlights", "b-pro-8-copper-led-headlights", "copper-led-headlights-h4-wooden-box", "m8-pro-led-headlight"],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "blaze-2000-led-headlight",
    productNumber: 44,
    name: "Blaze 2000 LED Headlight (Pair)",
    slug: "blaze-2000-led-headlight",
    shortDescription: "The small Blaze: a 6500K white LED headlight kit, 2 bulbs with their own drivers, in H4, H11, 9005 or 9006.",
    // Facts: read off the box and the driver label (H4, 12V, 6500K) in the shop's photos. Price: the owner, 28 Dec 2026.
    // 2000W is the figure on the box: do not repeat it as real power. The shop has not said that it has Canbus.
    description: `The Blaze 2000 is the smaller Blaze kit, at less than half the price of the Blaze 18000W. The light is 6500K white, and each bulb has its own separate driver (ballast).

Does It Have a Warranty?
Yes, 6 months. The Blaze 18000W has a 1-year replacement warranty.

Is It Really 2000 Watts?
No. 2000W is only the figure printed on the box, so do not compare kits by it.

Which Sockets Are Available?
H4, H11, 9005 and 9006. Each socket is a separate kit. The photos show the H4 bulb. One H4 pair gives low and high beam. The other sockets do one beam, low or high.

Blaze 2000 or Blaze 18000W?
Take the Blaze 2000 for a white LED light on a smaller budget. The Blaze 18000W is the stronger kit, with 4 copper pipes, Canbus and a metal case.

Fitting at Our Saddar Shop:
Bring your car to our shop in Saddar, Rawalpindi. We fit the bulbs and set the beam there. For other cities we send the kit with cash on delivery.

What's in the Box?
- 2 LED bulbs (one pair)
- 2 drivers, one for each bulb`,
    category: "led-lights",
    subcategory: "Headlight LEDs",
    basePrice: 5500,
    price: 5500,
    inStock: true,
    brand: "Blaze",
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/blaze-2000-h4-led-headlight-two-sets.jpg", "/images/products/blaze-2000-h4-led-bulb-real-photo.jpg", "/images/products/blaze-2000-h4-led-headlight-lights-on.jpg", "/images/products/blaze-2000-h4-led-bulb-driver-real-photo.jpg", "/images/products/blaze-2000w-led-headlight-box.jpg"],
    features: ["6500K white light", "Separate driver (ballast) for each bulb", "Black finned cooling base", "One box = 2 bulbs (one pair)", "6-month warranty"],
    specifications: {"Socket": "H4 / H11 / 9005 / 9006", "Sold As": "Pair (2 bulbs, 2 drivers)", "Colour Temperature": "6500K", "Voltage": "12V", "Maker's Box Rating": "2000W", "Cooling": "Finned base", "Warranty": "6 months"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: ["blaze-18000w-led-headlight", "m8-pro-led-headlight", "ktm-ai-led-headlight", "sh-pro-two-colour-led-headlight"],
    warranty: "6-Month Warranty",
  },
  {
    id: "liu-hjg-h-p115-3-lens-fog-light",
    productNumber: 45,
    name: "LIU HJG H-P115 Fog Lights, 3-Lens (Pair)",
    slug: "liu-hjg-h-p115-3-lens-fog-light",
    shortDescription: "Pair of LIU HJG fog lights with 3 projector lenses in each: white and yellow light, a red parking light and 3 cooling fans. No warranty.",
    // Facts: read off the light and its box, and shown by the shop on camera (28 Dec 2026). Price and no warranty: the owner, 29 Dec 2026. Watts, IP rating and voltage are what the maker prints on the box.
    description: `The LIU HJG H-P115 is the 3-lens version of our big 4-lens fog light. You get two lights for the car, each with three projector lenses, and they cost less than the 4-lens pair.

White, Yellow and Red Parking:
- White or off-white for clear nights.
- Yellow for fog, smog and rain.
- A red parking light behind the lenses.

3 Lens or 4 Lens?
The maker's box marks the 3-lens light 200W and the 4-lens light 240W. The 4-lens pair also has one more fan in each light and a 1-year replacement warranty. The H-P115 has no warranty.

Is It Waterproof?
The maker's box says IP68 waterproof.

Fitting at Our Saddar Shop:
Fitting is available at our shop in Saddar, Rawalpindi, which is open every day. For other cities we send the pair with cash on delivery. Measure the space on your car first, or send us your car's model on WhatsApp.

What's in the Box?
- 2 LIU HJG fog lights, 3 lenses in each
- Plug-in wiring units
- Two types of mounting brackets`,
    category: "led-lights",
    subcategory: "Fog Lights",
    basePrice: 15900,
    price: 15900,
    inStock: true,
    brand: "LIU HJG",
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/liu-hjg-h-p115-3-lens-fog-light-pair.jpg", "/images/products/liu-hjg-h-p115-red-parking-light.jpg", "/images/products/liu-hjg-h-p115-yellow-light-on.jpg", "/images/products/liu-hjg-h-p115-three-cooling-fans.jpg", "/images/products/liu-hjg-h-p115-box-200w.jpg"],
    features: ["Pair: 2 lights, 3 projector lenses in each", "White, yellow and off-white light", "Red parking light", "3 cooling fans built into each light", "No warranty on this pair"],
    specifications: {"Model": "LIU HJG H-P115", "Sold As": "Pair (2 lights)", "Lenses": "3 projector lenses in each light", "Light Colours": "White, yellow and off-white", "Parking Light": "Red", "Cooling": "3 built-in fans in each light", "Maker's Box Rating": "200W, IP68 waterproof", "Voltage": "DC 12V to 80V", "Warranty": "No warranty"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: ["liu-hjg-projector-fog-lights-4-lens", "liu-hjg-s124-3-lens-fog-light", "4x4-led-off-road-light-bar-4-lens", "led-off-road-light-bar-5-lens"],
  },
  {
    id: "liu-hjg-s124-3-lens-fog-light",
    productNumber: 46,
    name: "LIU HJG S124 Slim Fog Lights, 3-Lens (Pair)",
    slug: "liu-hjg-s124-3-lens-fog-light",
    shortDescription: "Slim LIU HJG 3-lens fog light pair with fan cooling: white and yellow light in a flat body. Our lowest-priced HJG pair. No warranty.",
    // Facts: read off the light and its box, and shown by the shop on camera (26 Dec 2026). Price and no warranty: the owner, 29 Dec 2026. Watts, IP rating and voltage are what the maker prints on the box.
    description: `The LIU HJG S124 is a flat, slim 3-lens fog light, sold as a pair. It is the lowest-priced HJG pair with a page on our site, and it needs less height than the H-P115.

White and Yellow:
Use white on a clear night and yellow in fog, smog and rain. The two night photos show the pair on a Honda City: first white, then yellow.

S124 or H-P115?
Both have three lenses. The S124 is slimmer and its box says 100W. The H-P115 is taller, has three fans and a red parking light, and its box says 200W.

Is It Waterproof?
The maker's box says IP68 waterproof.

Does It Have a Warranty?
No. This pair has no warranty.

Fitting at Our Saddar Shop:
Fitting is available at our shop in Saddar, Rawalpindi, which is open every day. For other cities we send the pair with cash on delivery. Measure the space on your car first, or send us your car's model on WhatsApp.

What's in the Box?
- 2 LIU HJG fog lights, 3 lenses in each
- Plug-in wiring units
- Mounting brackets with bolts`,
    category: "led-lights",
    subcategory: "Fog Lights",
    basePrice: 12900,
    price: 12900,
    inStock: true,
    brand: "LIU HJG",
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/liu-hjg-s124-3-lens-fog-light-pair.jpg", "/images/products/liu-hjg-s124-white-light-on-car.jpg", "/images/products/liu-hjg-s124-yellow-light-on-car.jpg", "/images/products/liu-hjg-s124-3-lens-real-photo.jpg", "/images/products/liu-hjg-s124-box.jpg"],
    features: ["Pair: 2 lights, 3 projector lenses in each", "White and yellow light", "Slim, flat body with fan cooling", "Brackets and plug-in wiring in the box", "No warranty on this pair"],
    specifications: {"Model": "LIU HJG S124 (H-S124)", "Sold As": "Pair (2 lights)", "Lenses": "3 projector lenses in each light", "Light Colours": "White and yellow", "Cooling": "Built-in fan", "Maker's Box Rating": "100W, IP68 waterproof", "Voltage": "DC 9V to 36V", "Warranty": "No warranty"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: ["liu-hjg-h-p115-3-lens-fog-light", "liu-hjg-projector-fog-lights-4-lens", "4x4-led-off-road-light-bar-4-lens", "led-off-road-light-bar-5-lens"],
  },
  {
    id: "liu-hjg-j-c20-bike-light",
    productNumber: 47,
    name: "LIU HJG J-C20 Bike Light, 3 LED (1 Piece)",
    slug: "liu-hjg-j-c20-bike-light",
    shortDescription: "Small LIU HJG 3 LED light for motorcycles: parking, yellow, white, high and flasher. Price for one light. No warranty.",
    // Facts: read off the light and its box, and shown by the shop on camera (28 Dec 2026). Price and no warranty: the owner, 29 Dec 2026. Watts, IP rating and voltage are what the maker prints on the box.
    description: `The LIU HJG J-C20 is the small HJG light for motorcycles, with three lenses in a black metal body. The price is for one light. For one on each side of the bike, order two.

Five Modes in One Light:
- Parking light in red and blue
- Yellow for fog, smog and rain
- White for clear nights
- High beam
- Flasher

Which Bikes Does It Suit?
It runs on DC 12V to 80V, so it is universal for motorcycles.

What Does the Box Say?
30 to 40W and 4000 lumens. Those are the maker's figures.

Does It Have a Warranty?
No. This light has no warranty.

Fitting at Our Saddar Shop:
Fitting is available at our shop in Saddar, Rawalpindi, which is open every day. For other cities we send the light with cash on delivery.`,
    category: "led-lights",
    subcategory: "Headlight LEDs",
    basePrice: 1800,
    price: 1800,
    inStock: true,
    brand: "LIU HJG",
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/liu-hjg-j-c20-bike-light.jpg", "/images/products/liu-hjg-j-c20-real-photo.jpg", "/images/products/liu-hjg-j-c20-yellow-light-on.jpg", "/images/products/liu-hjg-j-c20-red-blue-parking-light.jpg", "/images/products/liu-hjg-j-c20-box.jpg"],
    features: ["One light with 3 lenses", "Parking, yellow, white, high and flasher", "Red and blue parking light", "DC 12V to 80V", "No warranty on this light"],
    specifications: {"Type": "Motorcycle headlight", "Model": "LIU HJG J-C20", "Sold As": "1 piece", "Lenses": "3", "Modes": "Parking, yellow, white, high, flasher", "Voltage": "DC 12V to 80V", "Maker's Box Rating": "30 to 40W, 4000 lumens", "Warranty": "No warranty"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: ["rego-motorcycle-led-headlight", "liu-hjg-s124-3-lens-fog-light"],
  },
  {
    id: "4x4-led-off-road-light-bar-4-lens",
    productNumber: 7,
    name: "4x4 LED High Power Off-Road Light Bar (4-Lens)",
    slug: "4x4-led-off-road-light-bar-4-lens",
    shortDescription: "Pair of 4-lens LED off-road light bars for pickups and 4x4s.",
    description: `Product Overview:
Upgrade your vehicle's visibility, safety, and aggressive off-road look with the 4-Lens LED Projector Light Bar from Hasnain Auto. Engineered for extreme performance, this auxiliary light bar features advanced quad-projector lenses that concentrate light into a powerful, razor-sharp beam — ensuring maximum road coverage without blinding oncoming traffic. Whether you are driving through dense fog, heavy rain, or dark off-road trails, this multi-mode light guarantees crystal-clear vision.

Key Features & 4-in-1 Lighting Modes:
Adapt instantly to any weather or driving condition with four versatile built-in light modes:
- Pure White Light (6000K): Delivers a crisp, ultra-bright beam for standard night driving and clear highways.
- Golden Yellow Light (3000K): Cuts effortlessly through heavy fog, dust storms, and downpours, offering superior penetration and reducing glare.
- Yellow & White Mix (Dual Beam): Combines both colors to give you maximum brightness and wide peripheral road coverage.
- Strobe / Flicker Mode: Perfect for emergency situations, foggy conditions, or off-road group convoys to make your vehicle instantly visible.

Product Specifications & Build Quality:
- Quad-Projector Lens Technology: Features 4 high-intensity magnifying lenses that maximize light output and prevent scattering.
- Universal Fitment: Designed with a flexible mounting system to fit effortlessly on the front bumper, grille, or bull bar of almost any car, SUV, 4x4 (Hilux, Revo, Prado, Land Cruiser), or pickup truck.
- Rugged All-Weather Build: Built with a heavy-duty, die-cast aluminum housing that provides exceptional heat dissipation, waterproofing, and durability against rough terrains.
- Energy Efficient: High illumination output with low power consumption, ensuring zero strain on your vehicle's battery.

What's in the Box?
- 2x 4-Lens LED Projector Light Bars (Left & Right Pair)
- Complete Heavy-Duty Mounting Brackets & Fitting Hardware (Nuts/Bolts)

Why Shop From Hasnain Auto?
- 100% Quality Assurance: Rigorously tested for durability and performance.
- Professional Installation Available: Physical fitting services available at our Saddar, Rawalpindi showroom.
- Hassle-Free Shopping: Enjoy Cash on Delivery (COD) right at your doorstep across Pakistan.`,
    category: "led-lights",
    subcategory: "Fog Lights",
    basePrice: 4000,
    price: 4000,
    inStock: true,
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/4x4-led-off-road-light-bar-4-lens-1.jpg", "/images/products/4x4-led-off-road-light-bar-4-lens-2.jpg", "/images/products/4x4-led-off-road-light-bar-4-lens-3.jpg"],
    features: ["4 lenses per bar, pair", "Brackets + hardware included", "Spot + flood combo", "12V universal"],
    specifications: {"Lenses": "4 per bar", "Voltage": "12V", "Mount": "Bull bar / bumper / roof"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: ["led-off-road-light-bar-5-lens"],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "led-off-road-light-bar-5-lens",
    productNumber: 8,
    name: "LED Off-Road Light Bar (5-Lens)",
    slug: "led-off-road-light-bar-5-lens",
    shortDescription: "Pair of 5-lens LED off-road light bars — same line as the 4-lens.",
    description: `Conquer Darkness, Fog & Off-Road Trails! 5-Lens Dual-Color White & Amber Projector Pods with Red Accent Housing.

Command the toughest trails, pitch-black highways, and heavy winter fog with the LED Off-Road Light Bar (5-Lens). Engineered with five high-precision optical projector lenses housed inside a rugged matte-black die-cast aluminum body with aggressive red side accents, these compact light bars deliver extreme forward reach and wide peripheral coverage. Featuring dual-color white and amber/yellow illumination, you can switch effortlessly between crisp 6000K white light for clear night driving and penetrating 3000K yellow light for fog, rain, and dusty off-road conditions.

Key Features & Engineering:
- 5-Lens Optical Projector Array: Five individual convex projector lenses focus high-intensity LED output into a wide, sharp, long-throw beam with zero dark spots.
- Dual-Color White & Yellow Modes: Switch seamlessly between 6000K crystal-white light for dark roads and 3000K golden-yellow light for cutting through thick fog, smog, and heavy rain.
- Rugged Black & Red Die-Cast Aluminum Housing: Heavy-duty finned metal body with red anodized accents dissipates heat rapidly and resists water, mud, dust, and extreme vibrations.
- Universal 12V–24V Compatibility: Ideal for 4x4 SUVs, pickup trucks, jeeps, car bumpers/grilles, and heavy motorcycles.
- Complete Mounting Hardware Included: Comes with sturdy black metal mounting brackets and stainless bolts for flexible installation on bumpers, roof racks, bull bars, or crash guards.`,
    category: "led-lights",
    subcategory: "Fog Lights",
    basePrice: 4500,
    price: 4500,
    inStock: true,
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/led-off-road-light-bar-5-lens-1.jpg", "/images/products/led-off-road-light-bar-5-lens-2.jpg"],
    features: ["5 lenses per bar, pair", "Brackets + hardware included", "Spot + flood combo", "12V universal"],
    specifications: {"Lenses": "5 per bar", "Voltage": "12V", "Mount": "Bull bar / bumper / roof"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: ["4x4-led-off-road-light-bar-4-lens"],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "rego-motorcycle-led-headlight",
    productNumber: 9,
    name: "REGO Motorcycle LED Headlight",
    slug: "rego-motorcycle-led-headlight",
    shortDescription: "REGO super-bright motorcycle LED headlight — small dual-pod projector.",
    description: `Compact Size, Massive Output! Dual-Color White & Yellow Projector Beam for Bikes, Cars & Off-Road Rides.

Ride safely through pitch-black roads, heavy fog, and rain with the REGO Super Bright Motorcycle LED Mini Driving Lights. Engineered with high-precision optical projector lenses inside a rugged red-and-black aluminum casing, these compact auxiliary pods deliver an intense, focused beam pattern without blinding oncoming traffic. Featuring dual-color technology, you can switch seamlessly between crisp 6000K White for clear night cruising and 3000K Golden Yellow for cutting through thick winter fog, smog, and rain.

Key Features & Specifications:
- Dual-Color Beam Mode (White & Yellow): Instant switching between pure white light (high visibility on dark roads) and warm yellow light (all-weather fog and rain penetration).
- High-Brightness Projector Lens: Optical convex lens focuses 2000LM–3000LM of light into a sharp, wide beam with zero dark spots.
- Wide Voltage Compatibility (12V–80V DC): Works reliably on almost all motorcycles (70cc, 125cc, 150cc, heavy bikes), cars, rickshaws, and e-bikes without burning out.
- 20W–25W Efficient Power Output: Delivers maximum illumination while drawing low current, keeping your bike's battery and wiring completely safe.
- Rugged Waterproof Aluminum Housing: Heavy-duty die-cast aluminum body with red anodized accents resists water, dust, mud, and road vibrations.
- Adjustable Mounting Brackets Included: Comes with sturdy metal brackets and bolts for easy installation on handlebars, crash guards, front forks, or car bumpers.`,
    category: "led-lights",
    subcategory: "Headlight LEDs",
    basePrice: 2500,
    price: 2500,
    inStock: true,
    brand: "REGO",
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/rego-motorcycle-led-headlight-1.jpg", "/images/products/rego-motorcycle-led-headlight-2.jpg", "/images/products/rego-motorcycle-led-headlight-3.jpg"],
    features: ["Dual-pod projector", "12V–85V wide voltage", "Super bright"],
    specifications: {"Voltage": "12V–85V", "Type": "Motorcycle headlight"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: [],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "super-bright-t10-led-bulbs",
    productNumber: 10,
    name: "Super Bright T10 LED Bulbs (High Power)",
    slug: "super-bright-t10-led-bulbs",
    shortDescription: "Super bright high-power T10 LED wedge bulbs.",
    description: `Small Bulb, Massive Upgrade! Crisp 6000K White Glow for Parking Lights, Cabin, Trunk & License Plates.

Replace dull, yellowish factory bulbs with the Super Bright T10 High-Power LED Bulbs. Encased in a clear, heat-resistant silicone gel body for shock and moisture protection, these compact wedge bulbs feature multiple high-intensity SMD LED chips arranged for 360-degree uniform lighting. Whether used as front parking/pilot lights, interior map/dome lights, trunk lights, or rear license plate lights, they instantly give your vehicle a clean, modern luxury look.

Key Features & Specifications:
- High-Power Multi-SMD LED Chips: Delivers intense, crisp 6000K Crystal White brightness that is up to 3x brighter than standard halogen T10 bulbs.
- Protective Silicone Gel Coating: Transparent waterproof and shockproof encapsulation protects the LED chips from moisture, dust, and engine heat.
- Universal T10 Wedge Fitment (W5W / 194 / 168): Fits almost all cars and motorcycles in parking lights, speedometers, door courtesy lights, cabin/map lights, trunk lights, and number plate housings.
- Energy Saving & Low Heat: Draws minimal 12V DC power, preventing battery drain and avoiding melting of plastic light covers.
- Easy Plug-and-Play Installation: Simply pull out the old glass bulb and push in the T10 LED—zero wiring or modification needed.`,
    category: "led-lights",
    subcategory: "Interior Lighting",
    basePrice: 1000,
    price: 1000,
    inStock: true,
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/super-bright-t10-led-bulbs-1.jpg", "/images/products/super-bright-t10-led-bulbs-2.jpg"],
    features: ["High power", "12V", "Plug-and-play"],
    specifications: {"Socket": "T10", "Voltage": "12V"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: ["premium-t10-led-bulbs-ultra-bright", "t10-led-bulbs-super-bright"],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "super-bright-led-interior-dome-lights",
    productNumber: 11,
    name: "Super Bright LED Interior Dome Lights",
    slug: "super-bright-led-interior-dome-lights",
    shortDescription: "Round LED dome-light panels for car interiors.",
    description: `Flood Your Car Cabin with Daylight! Ultra-Wide Multi-Segment Illumination for Roof, Map & Trunk Lights.

Say goodbye to dim, single-bulb cabin lighting and transform your car's interior with the Super Bright Multi-Segment LED Interior Panel Light. Featuring an innovative 4-circle clover-style LED array, this high-power panel packs dozens of bright white LED chips into a sleek, low-profile board that illuminates every corner of your cabin. Whether you are reading, searching for items at night, or lighting up your boot/trunk, it delivers clean, wide-angle 6000K Crystal White brightness with universal plug-and-play compatibility.

Key Features & Specifications:
- High-Power Multi-Segment LED Design: Four interconnected circular LED clusters deliver maximum, shadow-free brightness across the entire cabin.
- Universal Fitment: Designed to fit seamlessly inside almost all car roof/dome light housings, map/reading lights, and trunk/luggage compartments.
- Plug-and-Play Connector Wiring: Equipped with pre-attached red-and-black extension leads and universal pin connectors for quick, solder-free installation.
- Easy Peel-and-Stick Backing: Slim, lightweight board easily mounts inside any light cover without rattling or loose connections.
- Energy Efficient & Long Lifespan: Operates on standard 12V DC power with ultra-low heat generation and extended durability.`,
    category: "led-lights",
    subcategory: "Interior Lighting",
    basePrice: 650,
    price: 650,
    inStock: true,
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/super-bright-led-interior-dome-lights-1.jpg", "/images/products/super-bright-led-interior-dome-lights-2.jpg"],
    features: ["4 round LED panels", "Bright white cabin light", "Adapters included"],
    specifications: {"Type": "Interior dome light", "Panels": "4 round"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: ["premium-auto-led-interior-light-kit"],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "premium-auto-led-interior-light-kit",
    productNumber: 12,
    name: "Premium Auto LED Interior Light Kit",
    slug: "premium-auto-led-interior-light-kit",
    shortDescription: "Rectangular LED panels for car dome and roof lights.",
    description: `Daylight-Bright Cabin Upgrade! High-Density 48-SMD Total Output with T10 & Spring-Loaded Festoon Adapters for Overhead Consoles, Map & Trunk Lights.

Transform dim, factory-yellow overhead lights into brilliant, daylight-clear cabin illumination with the Premium Auto LED Interior Light Kit. Designed specifically for dual-compartment roof consoles, dome lights, map/reading lights, and trunk housings, this complete kit includes two compact 24-SMD rectangular LED panels (48 bright white LEDs in total). Equipped with both T10 wedge connectors and an adjustable spring-loaded Festoon adapter, these ultra-thin boards install cleanly inside your car's overhead light cover in seconds—flooding your entire interior with crisp 6000K Crystal White light.

Key Features & Specifications:
- Dual High-Density 24-SMD Panels (48 LEDs Total): Each rectangular board packs 24 high-intensity white SMD chips (4x6 array) for wide, shadow-free cabin illumination.
- Universal Vehicle Compatibility (T10 & Festoon Adapters): Includes both T10 (W5W) wedge plugs and a spring-loaded adjustable Festoon adapter to fit virtually all car roof, map, door, and trunk light sockets.
- Sleek Overhead Console Fitment: Slim, low-profile square/rectangular boards sit neatly behind clear or frosted dome light lenses without blocking cover latches.
- Easy Peel-and-Stick Mounting: Features self-adhesive backing for secure, rattle-free attachment on bumpy roads.
- Energy Efficient & Low Heat: Runs cool on standard 12V DC automotive power with minimal battery draw and long-lasting durability.`,
    category: "led-lights",
    subcategory: "Interior Lighting",
    basePrice: 650,
    price: 650,
    inStock: true,
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/premium-auto-led-interior-light-kit-1.jpg", "/images/products/premium-auto-led-interior-light-kit-2.jpg", "/images/products/premium-auto-led-interior-light-kit-3.jpg", "/images/products/premium-auto-led-interior-light-kit-4.jpg"],
    features: ["2 rectangular LED panels", "Festoon adapters included", "Bright white cabin light"],
    specifications: {"Type": "Interior light kit", "Panels": "2 rectangular"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: ["super-bright-led-interior-dome-lights"],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "premium-t10-led-bulbs-ultra-bright",
    productNumber: 13,
    name: "Premium T10 LED Bulbs (Ultra-Bright)",
    slug: "premium-t10-led-bulbs-ultra-bright",
    shortDescription: "T10 / W5W LED wedge bulbs in a clear silicone sleeve, 6000K white, 12V.",
    description: `T10 / W5W LED Bulbs for Parking and Number Plate Lights

The box says W5W because that is the name many car handbooks use for the same small push-in bulb. If your old bulb is marked W5W, 194 or 168, this is the size that replaces it.

The LED chips sit on all sides of the bulb inside a clear silicone sleeve, so light spreads around the lamp instead of only forward. That suits parking (pilot) lights and number plate lights, where the bulb sits sideways in its housing. The sleeve also keeps out damp and dust.

Good to know:
- Colour: 6000K white, in place of the yellow of a factory bulb
- Fit: T10 / W5W / 194 / 168 wedge holders, 12V cars and motorcycles
- Fitting: pull out the old bulb and push this one in, no wiring
- Bulb does not light? Turn it around in the holder: LEDs work one way round only

Which T10 should I pick?
Choose this one for outside lights on a car without bulb warnings. If your dashboard shows a bulb-out warning with LEDs, take the Canbus 8000K bulb instead.`,
    category: "led-lights",
    subcategory: "Interior Lighting",
    basePrice: 1000,
    price: 1000,
    inStock: true,
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/premium-t10-led-bulbs-ultra-bright-1.jpg", "/images/products/premium-t10-led-bulbs-ultra-bright-2.jpg"],
    features: ["Ultra-bright", "12V", "Plug-and-play"],
    specifications: {"Socket": "T10", "Voltage": "12V"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: ["super-bright-t10-led-bulbs", "t10-led-bulbs-premium"],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "t10-led-bulbs-premium",
    productNumber: 14,
    name: "T10 LED Bulbs (Premium Automotive Lighting)",
    slug: "t10-led-bulbs-premium",
    shortDescription: "T10 LED bulbs for cabin, map, door and trunk lights, 6000K white, 12V.",
    description: `T10 LED Bulbs for the Cabin, Doors and Trunk

Map lights, door courtesy lights and the trunk lamp often use the same small T10 bulb, and they are the ones you notice most at night. These LEDs change that dim yellow light to a clean 6000K white.

They draw little power and run cooler than a glass bulb, which helps in small cabin lamps where the bulb sits close to a plastic cover. A clear silicone sleeve protects the chips from knocks when you push the bulb into a tight holder.

Good to know:
- Colour: 6000K white
- Fit: T10 wedge holders (also sold as W5W, 194 or 168), 12V
- Fitting: unclip the lamp cover, swap the bulb, clip it back
- Before you order: count the lamps you want to change and check each old bulb is the push-in wedge type

Not a wedge bulb?
Many roof lights use a long festoon bulb with a metal cap at each end. For those, see our 31mm festoon LED bulbs.`,
    category: "led-lights",
    subcategory: "Interior Lighting",
    basePrice: 1000,
    price: 1000,
    inStock: true,
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/t10-led-bulbs-premium-1.jpg", "/images/products/t10-led-bulbs-premium-2.jpg"],
    features: ["Ultra-bright", "12V", "Plug-and-play"],
    specifications: {"Socket": "T10", "Voltage": "12V"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: ["premium-t10-led-bulbs-ultra-bright", "premium-t10-led-canbus-bulbs-8000k"],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "led-festoon-bulbs-31mm-21-led",
    productNumber: 15,
    name: "LED Festoon Bulbs 31mm 21-LED",
    slug: "led-festoon-bulbs-31mm-21-led",
    shortDescription: "31mm festoon LED bulbs, 21 LEDs per bulb.",
    description: `Upgrade Dull Yellow Cabin Lights to Crisp, Luxury White Brilliance!

Give your car's interior a clean, modern, and luxury feel with the 31MM-21LED Premium Series Festoon Bulb. Designed to replace dim, factory-installed yellowish halogen bulbs, this compact powerhouse packs 21 high-intensity SMD LED chips into a standard 31mm frame. Whether you are looking for something in your cabin at night, lighting up your trunk, or illuminating your license plate, it delivers bright, uniform, crystal-white illumination without draining your car's battery.

Key Features & Specifications:
- 21x High-Brightness SMD LED Chips: Engineered with a dense 3x7 LED array that provides 300% brighter, wider, and shadow-free illumination compared to stock bulbs.
- Standard 31mm Festoon Fitment (DE3175 / DE3022): Universal 31mm length fits directly into most car dome lights, map/reading lights, door courtesy lights, trunk/boot lights, and license plate housings.
- Gold-Plated Conductive Terminals: Precision-crafted metallic end caps ensure a tight, rust-free connection with zero flickering over bumpy roads.
- Built-In Aluminum Heat Dissipation: Features an integrated metallic heatsink backing to prevent overheating and ensure a long, reliable lifespan.
- Energy Efficient & Low Power Draw: Operates on standard 12V DC automotive power while consuming minimal energy and generating very low heat.
- Instant Plug-and-Play Installation: No wiring or modification required — simply remove your old bulb and snap this LED into place in seconds.`,
    category: "led-lights",
    subcategory: "Interior Lighting",
    basePrice: 850,
    price: 850,
    inStock: true,
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/led-festoon-bulbs-31mm-21-led-1.jpg", "/images/products/led-festoon-bulbs-31mm-21-led-2.jpg"],
    features: ["21 LEDs per bulb", "31mm festoon", "Super bright", "12V"],
    specifications: {"Socket": "Festoon 31mm", "LEDs": "21 per bulb", "Voltage": "12V"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: ["premium-led-festoon-bulbs-cob"],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "premium-led-festoon-bulbs-cob",
    productNumber: 16,
    name: "Premium LED Festoon Bulbs (COB)",
    slug: "premium-led-festoon-bulbs-cob",
    shortDescription: "Premium festoon LED bulbs with one large COB chip each.",
    description: `Upgrade Dull Yellow Cabin Lights to Crisp, Luxury White Brilliance!

Give your car's interior a clean, modern, and luxury feel with the Premium LED Festoon Bulbs (COB). Designed to replace dim, factory-installed yellowish halogen bulbs, each bulb carries one large COB (chip-on-board) LED chip for a wide, bright spread of light in your cabin, trunk or license plate light.

Key Features & Specifications:
- One Large COB Chip per Bulb: A single wide chip-on-board LED gives a wide, bright spread of light.
- Festoon Fitment: For festoon sockets in dome lights, map/reading lights, door courtesy lights, trunk/boot lights, and license plate housings.
- Instant Plug-and-Play Installation: No wiring or modification required — simply remove your old bulb and snap this LED into place in seconds.`,
    category: "led-lights",
    subcategory: "Interior Lighting",
    basePrice: 850,
    price: 850,
    inStock: true,
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/premium-led-festoon-bulbs-cob-1.jpg", "/images/products/premium-led-festoon-bulbs-cob-2.jpg"],
    features: ["Large COB chip", "Wide bright spread", "Plug-and-play"],
    specifications: {"Socket": "Festoon", "Chip": "COB"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: ["led-festoon-bulbs-31mm-21-led"],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "premium-t10-led-canbus-bulbs-8000k",
    productNumber: 17,
    name: "Premium T10 LED Canbus Bulbs (8000K)",
    slug: "premium-t10-led-canbus-bulbs-8000k",
    shortDescription: "Canbus error-free T10 LED bulbs, cool white 8000K, 12V.",
    description: `Canbus T10 LED Bulbs, 8000K Cool White

Some cars check every bulb. When a normal LED draws less power than the old glass bulb, the car reads it as a blown bulb and shows a warning on the dashboard. Canbus bulbs are made to avoid that warning.

This is also the coolest colour in our T10 range. At 8000K the light has a blue tint, while our other T10 bulbs are a plain 6000K white. Pick it when you want that icy look in the parking lights, or to sit next to cool white headlights.

Good to know:
- Canbus error-free
- Colour: 8000K cool white with a blue tint
- Fit: T10 / W5W / 194 / 168 wedge holders, 12V
- Fitting: push-in, no wiring

Do I need Canbus?
If your car has never shown a bulb warning, a standard T10 bulb will do. If it has, or you are not sure, send us your car model and year on WhatsApp before you order.`,
    category: "led-lights",
    subcategory: "Interior Lighting",
    basePrice: 1250,
    price: 1250,
    inStock: true,
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/premium-t10-led-canbus-bulbs-8000k-1.jpg", "/images/products/premium-t10-led-canbus-bulbs-8000k-2.jpg"],
    features: ["Canbus error-free", "8000K", "12V", "Plug-and-play"],
    specifications: {"Socket": "T10", "Colour Temperature": "8000K", "Voltage": "12V"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: ["t10-led-bulbs-premium", "premium-t10-led-bulbs-ultra-bright-ceramic"],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "premium-t10-led-bulbs-ultra-bright-ceramic",
    productNumber: 18,
    name: "Premium T10 LED Bulbs (Ultra Bright, Ceramic)",
    slug: "premium-t10-led-bulbs-ultra-bright-ceramic",
    shortDescription: "T10 LED bulbs with a white ceramic body instead of silicone, 12V.",
    description: `T10 LED Bulbs with a Ceramic Body

Heat is what wears out a small LED bulb. This one is built on a solid white ceramic body in place of the soft silicone sleeve used on our other T10 bulbs. Ceramic does not soften or turn yellow with heat, so it suits lamps that stay on for a long time, such as parking lights.

It is also the lowest priced T10 in our range, which makes it an easy choice when you are changing several lamps at once.

Good to know:
- Body: white ceramic
- Colour: 6000K white
- Fit: T10 / W5W / 194 / 168 wedge holders, 12V
- Fitting: push-in, no wiring

Is there enough space?
The ceramic body is thicker and stiffer than a silicone bulb. If the lamp opening is narrow, compare it with your old bulb, or bring the car to our Saddar shop and we will check the size with you.`,
    category: "led-lights",
    subcategory: "Interior Lighting",
    basePrice: 650,
    price: 650,
    inStock: true,
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/premium-t10-led-bulbs-ultra-bright-ceramic-1.jpg", "/images/products/premium-t10-led-bulbs-ultra-bright-ceramic-2.jpg"],
    features: ["Ultra-bright", "White ceramic body", "12V", "Plug-and-play"],
    specifications: {"Socket": "T10", "Voltage": "12V"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: ["premium-t10-led-canbus-bulbs-8000k", "t10-led-bulbs-super-bright"],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "t10-led-bulbs-super-bright",
    productNumber: 19,
    name: "T10 LED Bulbs (Super Bright)",
    slug: "t10-led-bulbs-super-bright",
    shortDescription: "Multi-chip T10 LED bulbs for a stronger 6000K white light, 12V.",
    description: `Super Bright T10 LED Bulbs with More Chips per Bulb

If a standard T10 LED still looks weak in your parking lights, this is the step up. The board carries rows of LED chips on its faces and more at the tip, so light goes forward as well as to the sides.

The forward light matters in parking (pilot) lamps that have a reflector or a clear lens in front of the bulb. In a small cabin lamp it can be more light than you need, and one of our standard T10 bulbs is the better buy there.

Good to know:
- Colour: 6000K white
- Fit: T10 / W5W / 194 / 168 wedge holders, 12V
- Fitting: push-in, no wiring
- Change both sides together so the left and right parking lights match

Dashboard warning after fitting?
Your car is checking its bulbs. Ask us about the Canbus 8000K version, which is made for those cars.`,
    category: "led-lights",
    subcategory: "Interior Lighting",
    basePrice: 1250,
    price: 1250,
    inStock: true,
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/t10-led-bulbs-super-bright-1.jpg", "/images/products/t10-led-bulbs-super-bright-2.jpg"],
    features: ["Super bright", "12V", "Plug-and-play"],
    specifications: {"Socket": "T10", "Voltage": "12V"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: ["super-bright-t10-led-bulbs", "premium-t10-led-bulbs-ultra-bright-ceramic"],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "led-headlight-auto-intelligent-system-v150",
    productNumber: 20,
    name: "LED Headlight Auto Intelligent System (V-150)",
    slug: "led-headlight-auto-intelligent-system-v150",
    shortDescription: "V-150 high-power LED headlight kit with external drivers.",
    description: `Intelligent Night-Vision Engineering! Crisp 6500K Pure White Beam, Heavy-Duty Cooling & Smart Voltage Control.

Command dark roads with confidence using the LED Headlight Auto Intelligent System (V-150). Engineered for maximum brightness and electrical stability, this high-power kit features elongated dual-sided LED chips that deliver a wide, focused 6500K pure white beam without dark spots. Built with a black-and-gold finned aluminum heatsink, an external V-150 intelligent driver module, and rugged braided wiring, it comes neatly packed in a durable protective hard case—making it a reliable, long-lasting upgrade for daily city driving and motorway travel.

Key Features & Specifications:
- High-Power 6500K LED Chips: Produces intense, crystal-white illumination for clear road visibility, sharp sign reflection, and superior night-driving safety.
- Auto Intelligent V-150 External Driver: Dedicated metallic control box regulates voltage fluctuations, prevents flickering, and ensures error-free compatibility on modern vehicle electrical systems.
- Black & Gold Finned Aluminum Heatsink: Precision-milled cooling fins paired with a built-in silent turbo fan rapidly dissipate heat for consistent peak output.
- Heavy-Duty Braided Wiring Harness: Wrapped in a tough woven protective sleeve to resist engine bay heat, abrasion, and moisture.
- True Plug-and-Play Installation: Standard OEM connector design allows quick, hassle-free installation in minutes with zero wire cutting or modifications.
- Protective Hard Carrying Case: Presented in a sturdy black-and-red hard storage case with foam cushioning to keep the kit protected and authentic.`,
    category: "led-lights",
    subcategory: "Headlight LEDs",
    basePrice: 9500,
    price: 9500,
    inStock: true,
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/led-headlight-auto-intelligent-system-v150-1.jpg", "/images/products/led-headlight-auto-intelligent-system-v150-2.jpg", "/images/products/led-headlight-auto-intelligent-system-v150-3.jpg", "/images/products/led-headlight-auto-intelligent-system-v150-4.jpg"],
    features: ["External drivers", "Fan-cooled", "Plug-and-play"],
    specifications: {"Socket": "H4 / H11 / 9005 / 9006", "Driver": "V-150 High Power"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: [],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "sh-pro-two-colour-led-headlight",
    productNumber: 22,
    name: "SH Pro Two-Colour LED Headlight",
    slug: "sh-pro-two-colour-led-headlight",
    shortDescription: "One light, two colours: white + warm yellow. 1-year warranty.",
    description: `Conquer Any Weather! Switch Effortlessly Between 6000K Crystal White & 3000K Golden Yellow in One Bulb.

Master every road and weather condition with the SH Pro Two-Colour LED Headlight Kit. Engineered for drivers who need extreme brightness on clear nights and superior visibility during heavy winter fog, smog, or rain, these dual-color bulbs allow instant switching between pure white and warm yellow light using your vehicle's existing headlight switch. Built with a rugged black-and-gold finned aluminum heatsink, a silent high-speed turbo fan, and external control drivers, the SH Pro delivers reliable, high-output illumination all year round.

Key Features & Specifications:
- All-Weather Two-Colour Technology: Easily toggle between 6000K Crystal White for maximum clarity on dark highways and 3000K Golden Yellow to cut through thick fog, rain, and dust.
- High-Power 600W / 60,000LM Performance: Equipped with dual-color high-intensity LED chips that project a wide, dense, and focused beam with zero dark spots.
- Black & Gold Finned Aluminum Cooling System: Precision-milled aluminum heatsink paired with a high-speed silent turbo fan rapidly dissipates heat for consistent peak brightness.
- External Intelligent Control Drivers: Dedicated inline driver modules regulate voltage fluctuations, prevent flickering, and ensure smooth color switching.
- True Plug-and-Play Installation: Direct OEM connector fitment allows quick, hassle-free installation in minutes with zero wire cutting or extra switches required.`,
    category: "led-lights",
    subcategory: "Headlight LEDs",
    basePrice: 7500,
    price: 7500,
    inStock: true,
    brand: "SH Pro",
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/sh-pro-two-colour-led-headlight-1.jpg", "/images/products/sh-pro-two-colour-led-headlight-2.jpg", "/images/products/sh-pro-two-colour-led-headlight-3-car-wide.jpg", "/images/products/sh-pro-two-colour-led-headlight-4.jpg"],
    features: ["Two colours: white + warm yellow", "600W", "1-year warranty", "H4 / 9005 / H11"],
    specifications: {"Socket": "H4 / 9005 / H11", "Power": "600W", "Warranty": "1 year"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: [],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "rego-racing-copper-led-headlights-6500k",
    productNumber: 23,
    name: "REGO Racing LED Headlights (Copper, 6500K)",
    slug: "rego-racing-copper-led-headlights-6500k",
    shortDescription: "REGO Racing copper LED headlights, 6500K, perfect light angle.",
    description: `Flagship Copper Thermal Engineering! Extreme 6500K Crystal-White Brilliance, Full-Copper Body & External CANBUS Drivers.

Experience top-tier automotive lighting performance with the flagship REGO Racing Full-Copper LED Headlight Kit, presented in a signature luxury black magnetic box with custom foam cushioning. Engineered with a full copper-finish body, matching copper external control drivers, and high-output dual-sided LED chips, these bulbs deliver a razor-sharp, high-intensity 6500K pure white beam with maximum focus and zero dark spots. Designed for drivers who demand uncompromised night visibility and long-term thermal stability on dark highways and motorways.

Key Features & Specifications:
- Full-Copper Thermal Body & Heatsink: Precision-machined copper housing rapidly pulls heat away from the LED chips, preventing lumen drop and ensuring consistent peak brightness during extended night drives.
- High-Intensity 6500K Focus Beam: Engineered with high-output dual-sided LED chips and adjustable collar positioning to produce a clean, focused beam pattern that illuminates the road without blinding oncoming traffic.
- High-Speed Silent Turbo Cooling Fan: Built-in heavy-duty cooling fan works alongside the finned copper heatsink for superior heat dissipation and extended bulb lifespan.
- Matching Copper External CANBUS Drivers: Dedicated metallic driver modules regulate voltage fluctuations, eliminate flickering, and ensure error-free compatibility on modern vehicle electrical systems.
- True Plug-and-Play Installation: Direct OEM connector fitment with braided wiring allows quick, damage-free installation in minutes with zero wire cutting.
- Signature Black Presentation Box: Comes packed in a rigid black REGO Racing display box with precision-cut protective foam and user manual.`,
    category: "led-lights",
    subcategory: "Headlight LEDs",
    basePrice: 14500,
    price: 14500,
    inStock: true,
    brand: "REGO Racing",
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/rego-racing-copper-led-headlights-6500k-1.jpg", "/images/products/rego-racing-copper-led-headlights-6500k-2.jpg", "/images/products/rego-racing-copper-led-headlights-6500k-3.jpg", "/images/products/rego-racing-copper-led-headlights-6500k-4.jpg", "/images/products/rego-racing-copper-led-headlights-6500k-5.jpg"],
    features: ["Copper body", "6500K white light", "Perfect light angle", "H4 / H11 / 9005"],
    specifications: {"Socket": "H4 / H11 / 9005", "Colour Temperature": "6500K"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: ["rego-racing-h4-led-headlights", "rego-4-copper-h4-golden-box"],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "mother-6-copper-led-headlights",
    productNumber: 24,
    name: "Mother 6 Copper LED Headlights (Professional)",
    slug: "mother-6-copper-led-headlights",
    shortDescription: "Mother 6-copper LED headlights, gold professional edition.",
    description: `Ultimate 6-Copper Thermal Engineering! Unrivaled Long-Range 6000K Crystal-White Output & Multi-Module External CANBUS System.

Experience flagship-grade road illumination with the Mother 6-Copper Pipe Professional LED Headlight Kit. Engineered for automotive enthusiasts and long-distance highway drivers who demand maximum output without thermal throttling, these heavy-duty bulbs feature an advanced six-copper heat-pipe cooling architecture inside a precision gold-anodized body. Supported by dedicated external golden metallic CANBUS driver modules and rugged braided cables, this professional series kit delivers an intense, razor-sharp 6000K crystal-white beam that cuts through pitch-black roads and harsh weather with zero flickering.

Key Features & Engineering:
- 6x Vacuum-Sealed Copper Heat Pipes: Six pure copper thermal tubes rapidly pull heat away from the high-power LED chips, ensuring 100% peak brightness without dimming even on multi-hour motorway drives.
- Gold-Anodized Aluminum Heatsink & Turbo Fan: Precision-milled golden cooling fins paired with a silent high-speed turbo fan maximize airflow and extend bulb lifespan.
- Heavy-Duty External Metallic CANBUS Drivers: High-grade gold-finished external control modules regulate voltage fluctuations, eliminate dashboard error codes, and guarantee flicker-free performance.
- High-Intensity Focused Beam Pattern: Precision-aligned dual-sided LED chips project a wide, dense beam with a clean cut-off line—maximizing road visibility without blinding oncoming traffic.
- Braided Heat-Resistant Wiring Harness: Wrapped in a tough woven protective sleeve to withstand extreme engine bay heat, vibration, and moisture.
- True Plug-and-Play Installation: Direct OEM connector fitment allows fast, damage-free installation in minutes with zero wire cutting.`,
    category: "led-lights",
    subcategory: "Headlight LEDs",
    basePrice: 15500,
    price: 15500,
    inStock: true,
    brand: "MOTHER",
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/mother-6-copper-led-headlights-1-new2026.jpg", "/images/products/mother-6-copper-led-headlights-2-new2026.jpg", "/images/products/mother-6-copper-led-headlights-3-new2026.jpg", "/images/products/mother-6-copper-led-headlights-4-new2026.jpg", "/images/products/mother-6-copper-led-headlights-5-new2026.jpg"],
    features: ["6 copper tubes", "6000K white light", "High-range brightness", "Professional edition"],
    specifications: {"Socket": "H4 / H11 / 9005 / 9006", "Colour Temperature": "6000K"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: ["mother-led-headlights-green"],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "b-pro-8-copper-led-headlights",
    productNumber: 25,
    name: "B PRO LED Headlights (8 Copper, Super Focusing)",
    slug: "b-pro-8-copper-led-headlights",
    shortDescription: "B PRO 8-copper LED headlights, high power super focusing.",
    description: `⚡ EXTREME POWER. MAXIMUM COOLING. UNMATCHED PERFORMANCE.

Meet the Ultimate High-Performance LED Headlight from Hasnain Auto Decoration Accessories — our most powerful and fastest-performing LED lighting solution for drivers who want maximum illumination and serious road presence. 🚗💡🔥

Featuring an impressive 300W Real Power, 15 high-performance LEDs, a premium Korean LED Chip, 8 Copper Heat-Dissipation Tubes, an Aluminium Cooling Fan, and Advanced CANBUS Compatible Technology, this flagship LED is engineered to deliver an exceptional lighting upgrade for compatible vehicles.

With 8 copper cooling tubes, this LED is designed for enhanced heat dissipation and sustained performance, while its 300W Real Power puts it at the top of our LED performance range.

🚀 EXTREME 300W REAL POWER

⚡ 300W REAL POWER — OUR MOST POWERFUL LED

Built for drivers who don't want an ordinary lighting upgrade.

The 300W Real Power configuration delivers an extremely powerful lighting performance, designed to provide intense illumination and a stronger road presence than our lower-power LED models.

🔥 Maximum Power
💡 Maximum Illumination
🚗 Maximum Performance

If you're looking for one of the most powerful LED upgrades in our range, this is the flagship choice.

🔥 8 COPPER HEAT-DISSIPATION TUBES

❄️ ADVANCED 8-TUBE COOLING SYSTEM

The flagship cooling system features 8 Copper Pipe Tubes, providing multiple heat-transfer pathways away from the LED assembly.

Combined with the integrated Aluminium Cooling Fan, the system is designed to provide advanced thermal management and help maintain stable performance during extended operation.

🔥 8 Copper Tubes
❄️ Active Aluminium Fan Cooling
🌡️ Advanced Heat Management

More cooling capacity. More stability. Built for serious performance.

💡 15 HIGH-PERFORMANCE LEDs

The LED assembly features 15 high-performance LEDs designed to deliver powerful and consistent illumination.

The combination of multiple LEDs and 300W Real Power creates a high-output lighting setup for drivers who demand maximum performance from their headlights.

🇰🇷 PREMIUM KOREAN LED CHIP

At the heart of this high-performance lighting system is a premium Korean LED Chip, selected for powerful light performance, efficiency and consistent operation.

This advanced chip technology works together with the high-power LED configuration and advanced cooling system to provide a premium lighting experience.

🔌 ADVANCED CANBUS COMPATIBLE TECHNOLOGY

Equipped with Advanced CANBUS Compatible Technology, designed to improve compatibility with many modern vehicle electrical systems.

It can also help minimize common LED-related issues such as flickering or dashboard warning lights on compatible vehicles.

🚘 Modern Vehicle Compatibility
⚡ Stable Electrical Performance
🔌 Advanced CANBUS Technology

🎯 POWERFUL & CONTROLLED BEAM

Designed to provide strong, focused and controlled illumination when correctly installed in a compatible headlight housing.

Its high-output performance makes it an ideal choice for drivers who frequently travel at night, drive on highways or require stronger illumination on darker roads.

🌙 BUILT FOR THE NIGHT

Whether you're driving through:

🏙️ City Roads
🛣️ Highways
🌑 Dark Roads
🚗 Long-Distance Routes
🌧️ Low-Light Conditions

The 300W flagship LED is designed to deliver the powerful illumination needed for demanding night-driving conditions.

💎 PREMIUM PRODUCT SPECIFICATIONS

Product Type | 🔥 Flagship High-Performance LED Headlight
Real Power | ⚡ 300W
LED Quantity | 💡 15 LEDs
LED Chip | 🇰🇷 Korean Chip
Heat Dissipation | 🔥 8 Copper Pipe Tubes
Cooling System | ❄️ Aluminium Cooling Fan
Technology | 🔌 Advanced CANBUS Compatible
Performance Level | 🏆 Our Highest-Power LED
Warranty | 🛡️ 1 Year Replacement Warranty

🏆 WHY CHOOSE OUR 300W FLAGSHIP LED?

✔️ 300W Real Power
✔️ 15 High-Performance LEDs
✔️ Premium Korean LED Chip
✔️ 8 Copper Heat-Dissipation Tubes
✔️ Aluminium Cooling Fan
✔️ Advanced CANBUS Compatible Technology
✔️ Extremely Powerful Illumination
✔️ Advanced Thermal Management
✔️ Focused & Controlled Beam Performance
✔️ Premium Modern Design
✔️ Our Highest-Power LED Model
✔️ 1 Year Replacement Warranty

🔥 THE MOST POWERFUL LED IN OUR RANGE

Our LED range is built for different performance requirements — but when it comes to maximum power, the choice is clear.

300W REAL POWER + 8 COPPER TUBES = FLAGSHIP PERFORMANCE 🔥

The combination of 300W Real Power, 15 LEDs, Korean Chip technology, 8 Copper Heat-Dissipation Tubes, Aluminium Fan Cooling and Advanced CANBUS Technology makes this our most powerful and performance-focused LED headlight.

If you're looking for maximum lighting power and premium cooling technology, this is the LED designed to stand at the top. 🚗💨🔥

🛡️ 1 YEAR REPLACEMENT WARRANTY

Enjoy additional confidence with a 1 YEAR REPLACEMENT WARRANTY 🛡️

Warranty terms and conditions may apply.

🏪 AVAILABLE AT HASNAIN AUTO DECORATION ACCESSORIES

Hasnain Auto Decoration Accessories

Premium Car Accessories & Auto Decoration Solutions 🚘✨

📱 Call / WhatsApp: 03125127096
💬 WhatsApp Available

🔥 300W REAL POWER | 15 LEDs | 8 COPPER TUBES

🇰🇷 Korean Chip | ❄️ Aluminium Fan | 🔌 Advanced CANBUS Technology | 🛡️ 1 Year Replacement Warranty

💡 THE ULTIMATE POWER UPGRADE.

🔥 MAXIMUM POWER. MAXIMUM COOLING. MAXIMUM PERFORMANCE.`,
    category: "led-lights",
    subcategory: "Headlight LEDs",
    basePrice: 11500,
    price: 11500,
    inStock: true,
    brand: "B PRO",
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/b-pro-8-copper-led-headlights-1.jpg", "/images/products/b-pro-8-copper-led-headlights-2.jpg", "/images/products/b-pro-8-copper-led-headlights-3.jpg", "/images/products/b-pro-8-copper-led-headlights-4.jpg", "/images/products/b-pro-8-copper-led-headlights-5.jpg", "/images/products/b-pro-8-copper-led-headlights-6.jpg"],
    features: ["8 copper tubes", "Super focusing", "High power"],
    specifications: {"Socket": "H4 / H11 / 9005 / 9006"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: [],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "mother-led-headlights-green",
    productNumber: 26,
    name: "Mother LED Headlights (Green)",
    slug: "mother-led-headlights-green",
    shortDescription: "Mother green-edition LED headlights, 7500W drivers.",
    description: `Signature Emerald-Green Precision! Extreme Long-Range 6000K–6500K White Beam, Heavy-Duty Finned Heatsink & External CANBUS Driver.

Command pitch-black roads with unmatched clarity using the Mother Auto LED Headlight System (Green Edition). Engineered for drivers seeking high-output performance and durable thermal management, these bulbs feature an emerald-green anodized aluminum heatsink paired with precision dual-sided LED chips. Delivering a wide, focused 6000K–6500K crystal-white beam with zero dark spots, the kit includes an external black metallic CANBUS control box and rugged braided wiring for flicker-free reliability on daily city commutes and long motorway journeys.

Key Features & Engineering:
- High-Intensity Dual-Sided LED Chips: Projects a dense, far-reaching 6000K–6500K pure white beam with a clean cut-off pattern that maximizes visibility without blinding oncoming traffic.
- Emerald-Green Anodized Aluminum Heatsink & Turbo Fan: Thick radial cooling fins combined with a high-speed silent turbo fan rapidly dissipate heat to prevent dimming and extend bulb lifespan.
- External Metallic CANBUS Control Driver: Dedicated black control module stabilizes voltage fluctuations, eliminates dashboard error codes, and ensures smooth, flicker-free operation.
- Heavy-Duty Braided Wiring Harness: Wrapped in a tough woven protective sleeve to resist extreme engine bay heat, vibration, and moisture.
- True Plug-and-Play Fitment: Direct OEM socket design allows quick, damage-free installation in minutes with zero wire cutting or modifications.`,
    category: "led-lights",
    subcategory: "Headlight LEDs",
    basePrice: 14500,
    price: 14500,
    inStock: true,
    brand: "MOTHER",
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/mother-led-headlights-green-1.jpg", "/images/products/mother-led-headlights-green-2.jpg", "/images/products/mother-led-headlights-green-3.jpg", "/images/products/mother-led-headlights-green-4.jpg", "/images/products/mother-led-headlights-green-5.jpg", "/images/products/mother-led-headlights-green-6.jpg", "/images/products/mother-led-headlights-green-7.jpg"],
    features: ["Green anodised body", "Fan-cooled", "7500W drivers"],
    specifications: {"Socket": "H4 / H11 / 9005 / 9006", "Driver": "MOTHER 7500 watt"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: ["mother-6-copper-led-headlights"],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "volcano-lava-car-aroma-diffuser",
    productNumber: 27,
    name: "Volcano Lava Car Aroma Diffuser & Ultrasonic Humidifier",
    slug: "volcano-lava-car-aroma-diffuser",
    shortDescription: "Volcano lava mist aroma diffuser with dual-color LED ambience and ultrasonic humidifier.",
    description: `Turn Every Drive into a Luxury Lounge Experience! Hypnotic Erupting Lava Mist, Dual-Color LED Ambience & Whisper-Quiet Ultrasonic Aromatherapy.

Upgrade your car's interior atmosphere with the show-stopping Volcano Lava Car Aroma Diffuser & Ultrasonic Humidifier. Sculpted with a realistic 3D volcanic mountain core inside a sleek, futuristic metallic-black housing, this diffuser creates a mesmerizing visual effect—releasing ultra-fine, swirling cool mist illuminated by glowing lava-red and electric-blue LED ambient rings. More than just a luxury dashboard centerpiece, it neutralizes smoke, food, and stale cabin odors while keeping your car's air fresh, hydrated, and infused with your favorite essential oils or car perfumes.

Key Features & Engineering:
- Hypnotic Volcanic Lava Mist Effect: High-frequency ultrasonic atomization transforms water and essential oils into a dense, cool micro-mist that cascades dramatically around the illuminated volcano crater.
- Dual-Mode Ambient LED Lighting: Switch between fiery Volcanic Lava Red/Orange and futuristic Cyber Blue ambient glow (or dual-color blend) to match your car's interior mood lighting at night.
- Odor Elimination & Cabin Hydration: Effectively eliminates cigarette smoke, AC staleness, and unpleasant odors while adding soothing moisture to dry air-conditioned cabins.
- Whisper-Quiet Ultrasonic Operation: Engineered for silent performance so you enjoy pure relaxation and fresh fragrance without distracting motor noise.
- Sleek Dashboard & Console Fitment: Compact, weighted non-slip base sits securely on your dashboard or center console armrest without sliding during sharp turns.
- USB Plug-and-Play Convenience: Easily powers via your car's USB port or 12V charger adapter, making it equally versatile for your office desk or bedroom.`,
    category: "car-perfumes",
    subcategory: "Car Perfumes",
    basePrice: 6000,
    price: 6000,
    inStock: true,
    rating: 0,
    reviewCount: 0,
    images: ["/images/products/volcano-lava-car-aroma-diffuser-1.jpg", "/images/products/volcano-lava-car-aroma-diffuser-2.jpg", "/images/products/volcano-lava-car-aroma-diffuser-3.jpg", "/images/products/volcano-lava-car-aroma-diffuser-4.jpg", "/images/products/volcano-lava-car-aroma-diffuser-5.jpg", "/images/products/volcano-lava-car-aroma-diffuser-6.jpg"],
    video: "/videos/volcano-lava-car-aroma-diffuser.mp4",
    features: ["Volcanic lava mist effect", "Dual-color LED ambience", "USB powered"],
    specifications: {"Type": "Aroma diffuser & humidifier", "Power": "USB", "Lighting": "Dual-color LED"},
    vehicleCompatibility: { universal: true },
    relatedSlugs: ["premium-auto-led-interior-light-kit", "super-bright-led-interior-dome-lights"],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "waterproof-car-top-cover",
    productNumber: 28,
    name: "All-Weather Custom-Fit Car Top Cover",
    slug: "waterproof-car-top-cover",
    shortDescription: "Heavy-duty waterproof car body cover with mirror pockets and driver zip.",
    description: `Ultimate Protection from Sun, Rain, Dust & Scratches! Tailored Fit for All Hatchbacks, Sedans & SUVs.

Protect your vehicle's paintwork, interior upholstery, and exterior finish with Hasnain Auto's premium all-weather custom-fit car top covers. Tailored to the exact body lines of your car, our covers feature deep built-in side-mirror pockets, heavy-duty elasticized front and rear bottom hems for a secure hold in stormy winds, and a driver-side zippered access door so you can enter the vehicle without removing the whole cover.

Available Fabric Qualities:
- Chinese Fur (Imported - Fleece Lined): Multi-layer waterproof outer shell bonded to a soft white cotton fleece inner lining. Protects clear coat from dust and scratches. Comes in a heavy-duty transparent storage bag.
- Japanese Rubber Coat (Heavy Duty 5-6 Year Lifespan): Double-layer high-density Japanese rubberized composite with ballistic parachute reinforcement. 100% waterproof, UV-reflective, and engineered to endure 5 to 6 years of harsh Pakistani outdoor weather.
- Microfiber (Scratchless Paint Protect): Premium Japanese parachute outer fabric with a bonded scratch-free microfiber fabric lining on the inside. Specifically engineered for black and dark-colored vehicles prone to micro-swirl marks.
- Silver (Economy Standard): Lightweight silver-coated parachute fabric for daily indoor and shaded outdoor dust protection.
- Silver Fur (Local Fleece Lined): Standard silver weather-resistant outer layer with soft inner fleece backing for affordable daily protection.

Honest Advisory & Care Instructions:
Chinese Fur covers provide exceptional scratch protection and water repellency; however, under intense Pakistani monsoon weather where prolonged soaking rain is immediately followed by extreme 45°C+ direct sunlight, the heat-pressed lamination can gradually break down over 3 to 4 harsh cycles. For cars parked permanently outdoors in open direct sun and rain, we strongly recommend our heavy-duty Japanese Rubber Coat or Microfiber options for proven multi-year durability.`,
    category: "exterior-accessories",
    subcategory: "Car Top Covers",
    basePrice: 5499,
    price: 5499,
    originalPrice: 6500,
    inStock: true,
    isFeatured: true,
    featured: true,
    bestSeller: true,
    brand: "Hasnain Auto",
    rating: 0,
    reviewCount: 0,
    images: [
      "/images/products/top-cover-real-civic.jpg",
      "/images/products/top-cover-poster-beat-heat-corolla.jpg",
      "/images/products/top-cover-poster-beat-heat-civic.jpg",
      "/images/products/top-cover-poster-supreme-shield.jpg"
    ],
    features: [
      "100% Custom vehicle body fit with mirror pockets",
      "Driver-side zipper for convenient cabin access",
      "Elasticized bottom hems for high-wind stability",
      "Paint-safe scratch-free fleece & microfiber lining",
      "UV reflection & water-repellent weather shield"
    ],
    specifications: {
      "Material": "Multi-Layer Composite / Japanese Rubber / Microfiber",
      "Inner Lining": "Soft Fleece / Microfiber",
      "Features": "Driver Zip, Mirror Pockets, Bottom Elastic",
      "Compatibility": "Custom fit for Hatchback, Sedan, Crossover, SUV, 4x4"
    },
    vehicleCompatibility: { universal: true, note: "Tailored fit available for all vehicle models" },
    variants: [
      {
        name: "Quality Material",
        options: [
          "Chinese Fur (Imported - Fleece Lined)",
          "Japanese Rubber Coat (Heavy Duty 5-6 Year Lifespan)",
          "Microfiber (Scratchless Paint Protect)",
          "Silver (Economy Standard)",
          "Silver Fur (Local Fleece Lined)"
        ]
      },
      {
        name: "Vehicle Sizing",
        options: [
          "Hatchback (Alto, Cultus, Wagon R, Mehran, Vitz, Passo)",
          "Sedan (Corolla, Civic, City, Yaris, Alsvin, Grande)",
          "Mid-SUV / Crossover (Haval, Oshan X7, Sportage, Tucson, Vezel)",
          "Large SUV / 4x4 (Land Cruiser V8, Prado, Hilux Revo, Vigo, JAC T9)"
        ]
      }
    ],
    relatedSlugs: ["oem-clip-on-airpress", "custom-dashboard-velvet-mat", "flexible-magnetic-window-curtains"],
    warranty: "Quality Assurance Guarantee",
  },
  {
    id: "oem-clip-on-airpress",
    productNumber: 29,
    name: "OEM Clip-On Window Airpress / Rain Guards (4-Piece Set)",
    slug: "oem-clip-on-airpress",
    shortDescription: "Smoke-tinted door visors with stainless steel OEM locking clips.",
    description: `Drive in Fresh Air Rain or Shine! OEM Locking Clips, Heavy-Duty Smoke Tint & Aerodynamic Styling.

Upgrade your vehicle's profile while enjoying fresh airflow during rain and high-speed highway cruising with our OEM Clip-On Window Airpress (Door Visors). Unlike cheap stick-on visors that peel off at highway speeds or under summer heat, these premium deflectors feature genuine stainless steel mechanical clips that lock securely into your car's window channel, reinforced by genuine high-tack automotive double-sided adhesive tape.

Key Features & Benefits:
- Dual-Fastening Security: Engineered with stainless steel mounting clips that lock into the window frame plus automotive adhesive for rock-solid stability even at 140+ km/h.
- All-Weather Rain Deflection: Crack your windows open 1-2 inches in heavy rain to prevent windshield fogging without water entering the cabin.
- Reduces Wind Buffeting & Drag: Streamlined aerodynamic contour deflects wind noise and reduces turbulent interior buffeting.
- Deep Smoke Tint & UV Resistant: Virgin automotive-grade acrylic plastic that resists cracking, fading, and yellowing under intense summer sun.`,
    category: "exterior-accessories",
    subcategory: "Air Press",
    basePrice: 3450,
    price: 3450,
    originalPrice: 4200,
    inStock: true,
    isFeatured: true,
    featured: true,
    bestSeller: true,
    brand: "Hasnain Auto",
    rating: 0,
    reviewCount: 0,
    images: [
      "/images/products/airpress-clip-on-01.jpg",
      "/images/products/airpress-clip-on-02.jpg",
      "/images/products/airpress-clip-on-03.jpg",
      "/images/products/airpress-txr-real.jpg"
    ],
    features: [
      "Stainless steel OEM locking clips + automotive tape",
      "Heavy-duty smoke-tinted acrylic",
      "Deflects rain & reduces wind buffeting",
      "Precision-molded 4-piece set (front & rear doors)"
    ],
    specifications: {
      "Material": "Impact-Resistant Tinted Acrylic",
      "Mounting": "OEM Stainless Steel Clips + 3M Tape",
      "Set": "4-Piece Set (2 Front, 2 Rear)",
      "Finish": "Gloss Dark Smoke"
    },
    vehicleCompatibility: { universal: true, note: "Precision mold for each specific car model" },
    variants: [
      {
        name: "Vehicle Category",
        options: [
          "Hatchback & Sedan Cars (Corolla, Civic, City, Alto, Yaris, Alsvin)",
          "Compact SUV / Crossover (Sportage, Tucson, Vezel, Haval, Oshan X7)",
          "Large SUV & 4x4 (Land Cruiser, Prado, Hilux Revo, Vigo, JAC T9)"
        ]
      }
    ],
    relatedSlugs: ["txr-premium-airpress", "waterproof-car-top-cover", "custom-dashboard-velvet-mat"],
    warranty: "1-Year Fitment Guarantee",
  },
  {
    id: "txr-premium-airpress",
    productNumber: 30,
    name: "TXR Premium Aerodynamic Airpress Door Visors (4-Piece Set)",
    slug: "txr-premium-airpress",
    shortDescription: "Luxury TXR injection-molded aerodynamic airpress door visors.",
    description: `The Gold Standard in Window Deflectors! TXR Original Aerodynamic Styling & Heavy-Duty Durability.

For car enthusiasts who demand the absolute highest tier in vehicle styling and finish, TXR Premium Aerodynamic Airpress represents the apex of door visor engineering. Manufactured from heavy-gauge injection-molded optical polycarbonate with a deep gloss smoke finish and ultra-clean aerodynamic contours, TXR visors seamlessly blend into your car's exterior body lines without looking bulky.

Key Features & Specifications:
- Authentic TXR Engineering: Precision injection molding ensures zero distortion, razor-sharp edge lines, and OEM factory-fit alignment.
- High-Speed Aerodynamic Profile: Wind-tunnel optimized shape cuts down cabin wind turbulence and highway whistling.
- Superior Weather & UV Resilience: Will not discolor, crack, or warp under severe heat, monsoon rain, or automated car washes.
- Pre-Applied High-Bond Automotive Tape: Effortless installation with instant, enduring bond to window frames.`,
    category: "exterior-accessories",
    subcategory: "Air Press",
    basePrice: 7450,
    price: 7450,
    originalPrice: 9500,
    inStock: true,
    brand: "TXR",
    rating: 0,
    reviewCount: 0,
    images: [
      "/images/products/airpress-txr-real.jpg",
      "/images/products/airpress-txr-installed.jpg",
      "/images/products/airpress-txr-01.jpg",
      "/images/products/airpress-txr-02.jpg"
    ],
    features: [
      "Original TXR heavy-gauge injection molded acrylic",
      "Wind-tunnel optimized aerodynamic contours",
      "Ultra-sleek OEM factory-flush appearance",
      "Full 4-piece set with pre-applied high-bond tape"
    ],
    specifications: {
      "Brand": "TXR",
      "Material": "Injection-Molded UV-Polycarbonate",
      "Set": "4-Piece Complete Set",
      "Color": "Deep Gloss Smoke Tint"
    },
    vehicleCompatibility: { universal: true, note: "Tailored to your vehicle model" },
    variants: [
      {
        name: "Vehicle Sizing",
        options: [
          "Sedan (Corolla, Civic, City, Yaris, Alsvin, Grande)",
          "SUV & Crossover (Sportage, Tucson, Vezel, Oshan X7, Haval H6)",
          "Large 4x4 (Land Cruiser, Prado, Hilux Revo)"
        ]
      }
    ],
    relatedSlugs: ["oem-clip-on-airpress", "waterproof-car-top-cover"],
    warranty: "1-Year Quality Warranty",
  },
  {
    id: "custom-dashboard-velvet-mat",
    productNumber: 31,
    name: "Custom-Fit Laser-Cut Velvet Dashboard Mat",
    slug: "custom-dashboard-velvet-mat",
    shortDescription: "Premium heat-shield black velvet dashboard cover with laser-cut vents.",
    description: `Eliminate Dangerous Windshield Glare & Shield Your Dashboard from Cracks & UV Fading!

Prolong the life and luxury appearance of your interior with our Custom-Fit Laser-Cut Velvet Dashboard Mat. Specially designed for Pakistani weather conditions where scorching sun turns car dashboards into radiant heat ovens, this mat absorbs blinding sun reflections off your windshield while protecting delicate vinyl and plastic dashboards from drying out, fading, and developing costly cracks.

Key Features & Precision Craftsmanship:
- Precision Computerized Laser Cutting: Exact cutouts for AC vents, defrosters, audio tweeters, and airbag deployment seams for 100% factory functionality.
- Anti-Glare Black Velvet Surface: Dense, deep-black plush velvet fibers eliminate high-noon dashboard reflections against the windshield for safer driving visibility.
- Thermal Heat Shielding: Dramatically reduces dashboard surface temperatures, lowering cabin heat buildup and helping your air conditioning cool the vehicle faster.
- Non-Slip Silicone Grip Backing: Micro-textured silicone dotted backing keeps the mat firmly in place during acceleration, braking, and sharp turns without adhesives or residue.`,
    category: "exterior-accessories",
    subcategory: "Dashboard Mats",
    basePrice: 1850,
    price: 1850,
    originalPrice: 2400,
    inStock: true,
    isFeatured: true,
    featured: true,
    bestSeller: true,
    brand: "Hasnain Auto",
    rating: 0,
    reviewCount: 0,
    images: [
      "/images/products/dashboard-velvet-mat-installed.jpg",
      "/images/products/dashboard-velvet-mat-01.jpg"
    ],
    features: [
      "Computerized laser cut for perfect AC vent & speaker fit",
      "Deep black anti-glare plush velvet fabric",
      "Thermal heat shield prevents dashboard cracking & warping",
      "Non-slip silicone micro-dot backing"
    ],
    specifications: {
      "Material": "High-Density Thermal Velvet",
      "Backing": "Anti-Slip Silicone Grip",
      "Cutting": "Computer Laser Cut",
      "Color": "Pure Obsidian Black"
    },
    vehicleCompatibility: { universal: true, note: "Tailor-made for each car model's exact dashboard" },
    variants: [
      {
        name: "Vehicle Compatibility",
        options: [
          "Toyota (Corolla, Grande, Yaris, Hilux Revo, Prado, LC V8, Prius, Aqua, Vitz)",
          "Honda (Civic, City, BR-V, Vezel)",
          "Suzuki (Alto, Cultus, Wagon R, Swift, Mehran)",
          "Kia & Hyundai (Sportage, Tucson, Elantra, Sonata, Stonic, Picanto)",
          "Changan & Haval (Alsvin, Oshan X7, Haval H6, Jolion)"
        ]
      }
    ],
    relatedSlugs: ["flexible-magnetic-window-curtains", "aura-retractable-roller-curtains", "5d-all-weather-floor-mats"],
    warranty: "1-Year Color & Fit Guarantee",
  },
  {
    id: "flexible-magnetic-window-curtains",
    productNumber: 32,
    name: "Flexible Dark-Mesh Window Sunshade Curtains (4-Piece Set)",
    slug: "flexible-magnetic-window-curtains",
    shortDescription: "Breathable privacy mesh side window sunshades (burqa fabric).",
    description: `Beat the Brutal Summer Heat! Maximum Cabin Shade, UV Rejection & Total Driving Privacy.

Keep your passengers cool, comfortable, and protected from harsh sun rays with our Custom Flexible Dark-Mesh Window Sunshade Curtains. Crafted from premium breathable dark mesh fabric (often renowned as high-density burqa mesh material), these shades offer outstanding two-way benefits: deep shade and privacy from outside looking in, while preserving crystal-clear outward visibility for occupants and side mirrors.

Key Features & Specifications:
- High-Density Dark Mesh Shield: Filters up to 90% of harmful UV rays and reduces cabin temperatures significantly without compromising outward visibility.
- Flexible Memory Steel Frame: Spring-steel wire border bends effortlessly for quick installation and snaps right back into exact window frame contours.
- Privacy & Cabin Comfort: Protects children, rear passengers, and leather upholstery from direct sun glare while deterring prying eyes.
- Window Functionality Intact: Roll your windows down while parked or driving at low speeds to allow fresh breeze through the fine mesh while keeping bugs and road grit out.`,
    category: "exterior-accessories",
    subcategory: "Sunshades & Curtains",
    basePrice: 1250,
    price: 1250,
    originalPrice: 1800,
    inStock: true,
    isFeatured: true,
    featured: true,
    bestSeller: true,
    brand: "Hasnain Auto",
    rating: 0,
    reviewCount: 0,
    images: [
      "/images/products/window-curtains-magnetic-installed.jpg",
      "/images/products/window-curtains-mesh-01.jpg"
    ],
    features: [
      "High-density dark breathable mesh fabric",
      "Flexible spring-memory steel outer frame",
      "Filters 90% of UV rays and solar cabin heat",
      "Preserves outward visibility while ensuring outside privacy"
    ],
    specifications: {
      "Material": "High-Grade Breathable Dark Mesh",
      "Frame": "Flexible Memory Spring Steel",
      "Set": "4-Piece Set (2 Front, 2 Rear)",
      "Color": "Dark Charcoal Black"
    },
    vehicleCompatibility: { universal: true, note: "Custom-fitted shape for each car window model" },
    variants: [
      {
        name: "Vehicle Sizing",
        options: [
          "Sedans & Hatchbacks (Mehran, Alto, Cultus, Wagon R, Corolla, Civic, City, Yaris, Alsvin)",
          "SUVs & Crossovers (Sportage, Tucson, Vezel, Oshan X7, Haval H6, Prado, Revo)"
        ]
      }
    ],
    relatedSlugs: ["aura-retractable-roller-curtains", "custom-dashboard-velvet-mat", "waterproof-car-top-cover"],
    warranty: "1-Year Quality Assurance",
  },
  {
    id: "aura-retractable-roller-curtains",
    productNumber: 33,
    name: "Aura Luxury Retractable Roller Window Sunshades (2-Piece Set)",
    slug: "aura-retractable-roller-curtains",
    shortDescription: "Smooth retractable roller mechanism sunshades for side windows.",
    description: `Executive Luxury at the Touch of a Hand! Automatic Retracting Roller Sunshades.

Upgrade your vehicle's rear cabin to first-class executive luxury with Aura Retractable Roller Window Sunshades. Encased in a slim, matte-black aluminum roller housing that clips discreetly along your door panel, these roller blinds pull up smoothly and latch securely to the top window frame hook. When released, the precision spring-loaded damping mechanism retracts the screen effortlessly back into its cartridge.

Key Features & Luxury Engineering:
- Smooth Automatic Retraction: High-tensile internal spring mechanism rolls the shade up smoothly with zero jamming or sagging.
- Executive Heat & Glare Rejection: Perforated solar-reflective dark screen blocks searing afternoon heat and direct sun glare while maintaining a clear view out.
- Clean OEM-Style Installation: Mounts unobtrusively to interior window sills using non-invasive mounting brackets or high-strength adhesive pads.
- Universal Window Compatibility: Adapts elegantly to rear passenger windows across sedans, crossovers, and full-size luxury SUVs.`,
    category: "exterior-accessories",
    subcategory: "Sunshades & Curtains",
    basePrice: 5950,
    price: 5950,
    originalPrice: 7200,
    inStock: true,
    brand: "Aura",
    rating: 0,
    reviewCount: 0,
    images: [
      "/images/products/roller-curtains-01.jpg",
      "/images/products/roller-curtains-02.jpg"
    ],
    features: [
      "Smooth spring-damped automatic roller retraction",
      "Slim matte-black aluminum housing",
      "Perforated solar-rejection screen for clear outward view",
      "Universal passenger window fitment"
    ],
    specifications: {
      "Brand": "Aura",
      "Housing": "Anodized Aluminum",
      "Screen": "Solar-Reflective Perforated Poly",
      "Set": "2-Piece Window Set"
    },
    vehicleCompatibility: { universal: true },
    variants: [
      {
        name: "Set Package",
        options: [
          "2-Piece Set (Left & Right Window)",
          "4-Piece Set (Full Cabin)"
        ]
      }
    ],
    relatedSlugs: ["flexible-magnetic-window-curtains", "custom-dashboard-velvet-mat"],
    warranty: "1-Year Replacement Warranty",
  },
  {
    id: "5d-all-weather-floor-mats",
    productNumber: 34,
    name: "5D Custom Molded All-Weather Floor Mats",
    slug: "5d-all-weather-floor-mats",
    shortDescription: "5D molded deep-dish waterproof floor mats with heel pad.",
    description: `All-Weather Floor Protection! Molded Deep-Dish Edges, Waterproof Surface & Heavy-Duty Heel Pad.

Keep your car's carpeting spotless from mud, spilled drinks, monsoon water, and street dust with our 5D Custom Molded All-Weather Floor Mats. Engineered with high-rim molded edges that trap liquids and dirt inside the mat, these mats feature a multi-layer composite structure with a durable textured PVC top layer, a shock-absorbing EVA foam core, and an anti-skid bottom backing that locks directly into vehicle floor carpets.

Key Features & Specifications:
- High-Wall Molded Basin: Deep side rims trap dirt, water, mud, and debris, preventing spills from touching your original factory carpet.
- Reinforced Driver Heel Pad: Heavy-duty textured rubber or aluminum heel pad on the driver's side prevents premature wear and tear from shoes.
- 100% Waterproof & Washable: Simply pull the mats out, hose them down with water, wipe with a towel, and place back in seconds.
- Tailored Vehicle Floor Fit: Precision shaped for popular Pakistani hatchbacks, sedans, and crossovers.`,
    category: "floor-mats",
    subcategory: "Floor Mats",
    basePrice: 3850,
    price: 3850,
    originalPrice: 4800,
    inStock: true,
    isFeatured: true,
    featured: true,
    bestSeller: true,
    brand: "Hasnain Auto",
    rating: 0,
    reviewCount: 0,
    images: [
      "/images/products/floor-mats-5d-real.jpg",
      "/images/products/7d-floor-mats-premium.jpg"
    ],
    features: [
      "High-rim deep dish traps water, mud & dust",
      "Reinforced driver foot heel pad",
      "100% waterproof and easily washable",
      "Anti-skid carpet grip backing"
    ],
    specifications: {
      "Construction": "Multi-layer molded composite",
      "Waterproof": "100% Washable",
      "Set": "Full cabin set (Front & Rear)"
    },
    vehicleCompatibility: { universal: true, note: "Molded fit for all popular car models" },
    variants: [
      {
        name: "Car Model",
        options: [
          "Suzuki (Alto, Cultus, Wagon R, Swift, Mehran)",
          "Toyota (Corolla, Grande, Yaris)",
          "Honda (Civic, City)",
          "Changan Alsvin"
        ]
      }
    ],
    relatedSlugs: ["custom-dashboard-velvet-mat", "waterproof-car-top-cover"],
    warranty: "1-Year Quality Guarantee",
  },
  {
    id: "tp-all-weather-floor-mats",
    productNumber: 35,
    name: "TPE Extreme Protection All-Weather Floor Mats",
    slug: "tp-all-weather-floor-mats",
    shortDescription: "Heavy-duty TPE (TP) injection molded 3D all-weather full protection floor mats.",
    description: `The Toughest Floor Protection Ever Made! 100% Heavy-Duty Thermoplastic Injection Molded.

For drivers who demand indestructible floor protection that handles heavy mud, gravel, water, and daily abuse without deforming or cracking, TPE (TP) Floor Mats deliver unparalleled performance. Injection-molded from heavy-duty thermoplastic elastomer (TPE), these mats offer maximum deep-dish wall height, zero toxic chemical odor, and 100% laser-scanned vehicle floor coverage.

Key Features & Extreme Durability:
- Heavy-Duty TPE (Thermoplastic Elastomer): Extremely durable thermoplastic that will not deform, crack, or curl even under extreme 50°C summer heat or freezing winter temperatures.
- Ultra-Deep Spill Channels: Channels and reservoirs trap liters of spilled liquids, mud, and sand away from your footwear and carpet.
- Direct OEM Snap-Lock Holes: Retains factory floor anchor hooks for zero sliding under pedals, ensuring total driving safety.
- Quick Jet-Wash Cleaning: Mud and grime rinse off instantly with high-pressure water.`,
    category: "floor-mats",
    subcategory: "All-Weather Mats",
    basePrice: 8450,
    price: 8450,
    originalPrice: 10500,
    inStock: true,
    brand: "Hasnain Auto",
    rating: 0,
    reviewCount: 0,
    images: [
      "/images/products/tp-full-protection-mats.jpg",
      "/images/products/floor-mats-5d-real.jpg"
    ],
    features: [
      "Heavy-duty thermoplastic elastomer (TPE) injection molded",
      "Extra deep dish spill-containment reservoirs",
      "Zero toxic odor, eco-friendly automotive grade",
      "OEM anchor lock compatibility for pedal safety"
    ],
    specifications: {
      "Material": "Heavy-Duty Thermoplastic Elastomer (TPE)",
      "Cleaning": "Pressure Wash Safe",
      "Coverage": "Complete Laser-Scanned Floor Fit"
    },
    vehicleCompatibility: { universal: true, note: "Available for major sedans, crossovers & SUVs" },
    variants: [
      {
        name: "Vehicle Sizing",
        options: [
          "Sedans (Corolla, Civic, City, Yaris, Alsvin)",
          "Crossovers & SUVs (Sportage, Tucson, Vezel, Oshan X7, Haval H6)",
          "4x4 & Pickups (Land Cruiser V8, Prado, Hilux Revo, JAC T9)"
        ]
      }
    ],
    relatedSlugs: ["5d-all-weather-floor-mats", "waterproof-car-top-cover", "oem-clip-on-airpress"],
    warranty: "3-Year Durability Guarantee",
  },
  {
    id: "poshish-plain-premium-pp",
    productNumber: 36,
    name: "Plain Premium Poshish – Custom Fit Seat Covers (PP)",
    slug: "poshish-plain-premium-pp",
    shortDescription: "Smooth plain leatherite custom seat covers with original fitting. 5-year warranty.",
    description: `Clean, Minimal, Built to Last.

Our entry-level Plain Premium poshish delivers a factory-fresh look at an unbeatable price. Smooth premium leatherite panels with clean lines and no quilting — perfect for those who prefer understated elegance.

Every set is custom-made for your exact car model with original fitting. We measure, cut, and hand-stitch each piece to match your seats perfectly — headrests, armrests, and rear bench included.

Starting from Rs 9,000 (Alto/hatchback) and Rs 10,000 (sedan). Custom color combinations quoted on request.

Highlights:
- Custom-fitted to your exact car model — not universal, not off-the-shelf
- Premium breathable leatherite — cool in summer, easy to clean
- 5-year warranty on stitching and fitting
- Complete set: front seats, rear bench, headrests, armrest cover
- Walk-in fitting at our Rawalpindi shop or nationwide delivery`,
    category: "seat-covers",
    subcategory: "Plain Premium",
    isSeatCover: true,
    isFeatured: true,
    basePrice: 9000,
    price: 9000,
    inStock: true,
    rating: 0,
    reviewCount: 0,
    images: ["/images/poshish/real-pp-plain-beige-sedan.jpg", "/images/poshish/real-pp-plain-beige-alto.jpg", "/images/poshish/real-stitching-closeup.jpg"],
    features: ["Custom-fitted to your exact car", "Smooth plain leatherite", "5-year warranty", "Complete set including headrests"],
    specifications: { "Material": "Premium PU Leatherite", "Pattern": "Plain smooth panels", "Warranty": "5 years on stitching & fitting", "Alto/Hatchback": "Rs 9,000", "Sedan": "Rs 10,000", "Fitting": "Walk-in or delivery" },
    vehicleCompatibility: { universal: true, note: "Custom-made for any car model" },
    relatedSlugs: ["poshish-leatherite-9-panel-lr9", "poshish-diamond-stitch-8-st8"],
    warranty: "5-Year Warranty on Stitching & Fitting",
  },
  {
    id: "poshish-leatherite-9-panel-lr9",
    productNumber: 37,
    name: "Leatherite 9-Panel Poshish – Custom Fit Seat Covers (LR9)",
    slug: "poshish-leatherite-9-panel-lr9",
    shortDescription: "9-panel leatherite design with two-tone finish and contrast piping. Custom fit, 5-year warranty.",
    description: `Refined Two-Tone Design, Tailored to Your Car.

The LR9 steps up with a stylish 9-panel layout and contrast piping that gives your interior a designer look. Two-tone color combinations add depth and character — tan with brown, beige with black, or any custom combo you choose.

Every set is custom-made for your exact car model with original fitting. Hand-stitched construction ensures durability that lasts.

Starting from Rs 10,500 (Alto/hatchback) and Rs 14,500 (sedan). Custom designs quoted separately.

Highlights:
- 9-panel leatherite design with contrast piping
- Custom-fitted to your exact car model — original fitting
- 5-year warranty on stitching and fitting
- Two-tone color options available
- Complete set: front seats, rear bench, headrests, armrest cover`,
    category: "seat-covers",
    subcategory: "Leatherite 9-Panel",
    isSeatCover: true,
    basePrice: 10500,
    price: 10500,
    inStock: true,
    rating: 0,
    reviewCount: 0,
    images: ["/images/poshish/real-corolla-tan-diamond.jpg", "/images/poshish/real-pp-plain-beige-sedan.jpg", "/images/poshish/real-stitching-closeup.jpg"],
    features: ["9-panel design with contrast piping", "Two-tone color combos", "5-year warranty", "Custom-fitted original fitting"],
    specifications: { "Material": "Premium PU Leatherite", "Pattern": "9-panel with piping", "Warranty": "5 years on stitching & fitting", "Alto/Hatchback": "Rs 10,500", "Sedan": "Rs 14,500", "Fitting": "Walk-in or delivery" },
    vehicleCompatibility: { universal: true, note: "Custom-made for any car model" },
    relatedSlugs: ["poshish-plain-premium-pp", "poshish-diamond-stitch-8-st8"],
    warranty: "5-Year Warranty on Stitching & Fitting",
  },
  {
    id: "poshish-diamond-stitch-8-st8",
    productNumber: 38,
    name: "Diamond Stitch 8-Panel Poshish – Custom Fit Seat Covers (St8)",
    slug: "poshish-diamond-stitch-8-st8",
    shortDescription: "Diamond quilted 8-panel sporty design. Custom fit for any car, 5-year warranty.",
    description: `Sporty Diamond Quilting That Turns Heads.

The St8 brings the popular diamond stitch pattern in an 8-panel sporty layout. Bold contrast colors like red and black or cream and black create a head-turning interior that looks like a luxury upgrade.

Every set is custom-made for your exact car model. Hand-stitched diamond quilting with precision alignment across all panels.

Starting from Rs 13,000 (Alto/hatchback) and Rs 18,500 (sedan). Custom designs quoted separately.

Highlights:
- Diamond quilted stitching with 8-panel sporty design
- Bold two-tone color combinations
- Custom-fitted to your exact car model — original fitting
- 5-year warranty on stitching and fitting
- Complete set: front seats, rear bench, headrests, armrest cover`,
    category: "seat-covers",
    subcategory: "Diamond Stitch",
    isSeatCover: true,
    isFeatured: true,
    basePrice: 13000,
    price: 13000,
    inStock: true,
    rating: 0,
    reviewCount: 0,
    images: ["/images/poshish/real-st8-red-black-swift.jpg", "/images/poshish/real-civic-red-black.jpg", "/images/poshish/real-stitching-closeup.jpg"],
    features: ["Diamond quilted 8-panel design", "Sporty two-tone colors", "5-year warranty", "Custom-fitted original fitting"],
    specifications: { "Material": "Premium PU Leatherite", "Pattern": "Diamond stitch, 8 panels", "Warranty": "5 years on stitching & fitting", "Alto/Hatchback": "Rs 13,000", "Sedan": "Rs 18,500", "Fitting": "Walk-in or delivery" },
    vehicleCompatibility: { universal: true, note: "Custom-made for any car model" },
    relatedSlugs: ["poshish-diamond-stitch-27-st27", "poshish-leatherite-9-panel-lr9"],
    warranty: "5-Year Warranty on Stitching & Fitting",
  },
  {
    id: "poshish-diamond-stitch-27-st27",
    productNumber: 39,
    name: "Diamond Stitch 27-Panel Poshish – Custom Fit Seat Covers (St27)",
    slug: "poshish-diamond-stitch-27-st27",
    shortDescription: "Full 27-panel diamond stitch covering seats, headrests and armrests. 5-year warranty.",
    description: `Full Diamond Coverage — The Complete Luxury Treatment.

The St27 is our most popular premium tier. Full 27-panel diamond stitch coverage wraps every surface — seats, headrests, armrests, and even the rear bench center fold. The result is a fully quilted interior that rivals factory luxury upgrades.

Every set is custom-made for your exact car model with original fitting. This is the tier most customers choose for a complete interior transformation.

Starting from Rs 14,500 (Alto/hatchback) and Rs 21,500 (sedan). Custom designs quoted separately.

Highlights:
- Full 27-panel diamond stitch — seats, headrests, armrests all covered
- Premium leatherite with contrast stitching
- Custom-fitted to your exact car model — original fitting
- 5-year warranty on stitching and fitting
- Most popular tier for complete interior makeover`,
    category: "seat-covers",
    subcategory: "Diamond Stitch",
    isSeatCover: true,
    bestSeller: true,
    basePrice: 14500,
    price: 14500,
    inStock: true,
    rating: 0,
    reviewCount: 0,
    images: ["/images/poshish/real-st27-black-diamond.jpg", "/images/poshish/real-corolla-tan-diamond.jpg", "/images/poshish/real-stitching-closeup.jpg"],
    features: ["Full 27-panel diamond stitch", "Every surface covered", "5-year warranty", "Most popular premium tier"],
    specifications: { "Material": "Premium PU Leatherite", "Pattern": "Diamond stitch, 27 panels", "Warranty": "5 years on stitching & fitting", "Alto/Hatchback": "Rs 14,500", "Sedan": "Rs 21,500", "Fitting": "Walk-in or delivery" },
    vehicleCompatibility: { universal: true, note: "Custom-made for any car model" },
    relatedSlugs: ["poshish-nappa-style-3-ns3", "poshish-diamond-stitch-8-st8"],
    warranty: "5-Year Warranty on Stitching & Fitting",
  },
  {
    id: "poshish-nappa-style-3-ns3",
    productNumber: 40,
    name: "Nappa Style 3 Premium Poshish – Custom Fit Seat Covers (NS3)",
    slug: "poshish-nappa-style-3-ns3",
    shortDescription: "Premium nappa-style leather with elegant curved panel design. The ultimate poshish tier.",
    description: `The Ultimate in Automotive Luxury.

The NS3 Nappa Style 3 is our flagship tier — premium nappa-style leather with an elegant curved panel design that flows with the contours of your seats. The soft-touch material, refined stitching, and sophisticated color palettes create an interior that looks and feels like a European luxury car.

Every set is custom-made for your exact car model with original fitting. This is the pinnacle of custom poshish craftsmanship.

Starting from Rs 16,500 (Alto/hatchback) and Rs 25,000 (sedan). Custom designs quoted separately.

Highlights:
- Premium nappa-style leather with curved flowing panels
- Soft-touch material with refined hand-stitching
- Custom-fitted to your exact car model — original fitting
- 5-year warranty on stitching and fitting
- Our flagship tier — the best we make`,
    category: "seat-covers",
    subcategory: "Nappa Style",
    isSeatCover: true,
    basePrice: 16500,
    price: 16500,
    badge: "Premium",
    inStock: true,
    rating: 0,
    reviewCount: 0,
    images: ["/images/poshish/real-ns3-cream-rear.jpg", "/images/poshish/ai_yaris-white-black-rear.jpg", "/images/poshish/real-stitching-closeup.jpg"],
    features: ["Nappa-style leather", "Curved flowing panel design", "5-year warranty", "Flagship premium tier"],
    specifications: { "Material": "Nappa-style Premium Leather", "Pattern": "Curved 3-panel flowing design", "Warranty": "5 years on stitching & fitting", "Alto/Hatchback": "Rs 16,500", "Sedan": "Rs 25,000", "Fitting": "Walk-in or delivery" },
    vehicleCompatibility: { universal: true, note: "Custom-made for any car model" },
    relatedSlugs: ["poshish-diamond-stitch-27-st27", "poshish-diamond-stitch-8-st8"],
    warranty: "5-Year Warranty on Stitching & Fitting",
  },
];

// NOTE (2026-11-16): the 21 old products were removed on the owner's order.
// The 26 new products (real images from the "All Pictures" Drive folder) were
// added 2026-11-16 with SAMPLE prices. On 2026-11-19 sumair gave the CORRECT
// prices by product number (#01-#26) and they replaced all 26 prices here
// (price + basePrice; the 8 old originalPrice "was" values were removed, so
// no struck-through discount shows). Do NOT re-add the old products.

// Active products & categories exported for components & SEO
export const ACTIVE_PRODUCTS_DATA = PRODUCTS_DATA.filter((p) => !p.hidden);
export const ACTIVE_CATEGORIES_DATA = CATEGORIES_DATA.filter((c) => !c.hidden);

// TOP COLLECTIONS (2026-11-16, sumair): the 15 light-type collections from the
// homepage, now also the shop's categories. Each collection lists the product
// slugs that belong to it — explicit, never guessed. A dual-beam H4 kit
// belongs to both Low Beam and High Beam (that is what dual-beam means).
// Collections with no products yet stay empty and show "Coming soon".
export interface CollectionInfo {
  id: string;
  name: string;
}

export const COLLECTIONS_LIST: CollectionInfo[] = [
  // 2026-12-06: the 5 custom poshish tiers (added 2026-12-01) were in no
  // collection, so no menu or category page reached them.
  { id: "seat-covers", name: "Custom Poshish" },
  { id: "car-covers", name: "Car Top Covers" },
  { id: "air-press", name: "Door Visors & Air Press" },
  { id: "floor-mats", name: "Floor & TPE Mats" },
  { id: "sunshades-curtains", name: "Sunshades & Curtains" },
  { id: "dashboard-mats", name: "Dashboard Mats" },
  { id: "car-perfumes", name: "Car Perfumes" },
  { id: "ambient-lights", name: "Ambient Lights" },
  { id: "auxpods", name: "Pods - Auxiliary Lighting" },
  { id: "low-beam", name: "Low Beam" },
  { id: "high-beam", name: "High Beam" },
  { id: "fog-lights", name: "Fog Lights" },
  { id: "parking-lights", name: "Parking Lights" },
  { id: "cabin-lights", name: "Cabin Lights" },
  { id: "turn-signal", name: "Turn Signal" },
  { id: "dynamic-side-mirrors", name: "Dynamic Side Mirrors" },
  { id: "license-plate", name: "License Plate" },
  { id: "brake-lights", name: "Brake Lights" },
  { id: "fender-lights", name: "Fender Lights" },
  { id: "reverse-lights", name: "Reverse Lights" },
  { id: "motorcycle-leds", name: "Motorcycle LEDs" },
];

export const COLLECTION_PRODUCT_SLUGS: Record<string, string[]> = {
  "seat-covers": [
    "poshish-plain-premium-pp",
    "poshish-leatherite-9-panel-lr9",
    "poshish-diamond-stitch-8-st8",
    "poshish-diamond-stitch-27-st27",
    "poshish-nappa-style-3-ns3",
  ],
  "car-covers": ["waterproof-car-top-cover"],
  "air-press": ["oem-clip-on-airpress", "txr-premium-airpress"],
  "floor-mats": ["5d-all-weather-floor-mats", "tp-all-weather-floor-mats"],
  "sunshades-curtains": ["flexible-magnetic-window-curtains", "aura-retractable-roller-curtains"],
  "dashboard-mats": ["custom-dashboard-velvet-mat"],
  "car-perfumes": ["volcano-lava-car-aroma-diffuser"],
  "ambient-lights": ["super-bright-led-interior-dome-lights", "premium-auto-led-interior-light-kit"],
  "auxpods": ["liu-hjg-projector-fog-lights-4-lens", "liu-hjg-h-p115-3-lens-fog-light", "liu-hjg-s124-3-lens-fog-light", "4x4-led-off-road-light-bar-4-lens", "led-off-road-light-bar-5-lens"],
  // 2026-12-28: the LIU HJG brand page, /collections/liu-hjg-fog-lights/. Not in COLLECTIONS_LIST
  // or the menu: it is a second way into products that already sit in Fog Lights. Add every
  // LIU HJG product that gets a product page (and set its productSlug in LIU_HJG_MODELS below).
  "liu-hjg": ["liu-hjg-projector-fog-lights-4-lens", "liu-hjg-h-p115-3-lens-fog-light", "liu-hjg-s124-3-lens-fog-light", "liu-hjg-j-c20-bike-light"],
  "low-beam": [
    "h11-mini-projector-lens-led",
    "sh-pro-two-colour-led-headlight",
    "ktm-ai-led-headlight",
    "rego-racing-h4-led-headlights",
    "y6-h4-mini-projector-lens",
    "rego-4-copper-h4-golden-box",
    "copper-led-headlights-h4-wooden-box",
    "led-headlight-auto-intelligent-system-v150",
    "rego-racing-copper-led-headlights-6500k",
    "mother-6-copper-led-headlights",
    "b-pro-8-copper-led-headlights",
    "mother-led-headlights-green",
    "blaze-18000w-led-headlight",
    "blaze-2000-led-headlight",
    "m8-pro-led-headlight",
  ],
  "high-beam": [
    "sh-pro-two-colour-led-headlight",
    "ktm-ai-led-headlight",
    "rego-racing-h4-led-headlights",
    "y6-h4-mini-projector-lens",
    "rego-4-copper-h4-golden-box",
    "copper-led-headlights-h4-wooden-box",
    "led-headlight-auto-intelligent-system-v150",
    "rego-racing-copper-led-headlights-6500k",
    "mother-6-copper-led-headlights",
    "b-pro-8-copper-led-headlights",
    "mother-led-headlights-green",
    "blaze-18000w-led-headlight",
    "blaze-2000-led-headlight",
    "m8-pro-led-headlight",
  ],
  "fog-lights": ["liu-hjg-projector-fog-lights-4-lens", "liu-hjg-h-p115-3-lens-fog-light", "liu-hjg-s124-3-lens-fog-light", "4x4-led-off-road-light-bar-4-lens", "led-off-road-light-bar-5-lens"],
  "parking-lights": [
    "super-bright-t10-led-bulbs",
    "premium-t10-led-bulbs-ultra-bright",
    "t10-led-bulbs-premium",
    "premium-t10-led-canbus-bulbs-8000k",
    "premium-t10-led-bulbs-ultra-bright-ceramic",
    "t10-led-bulbs-super-bright",
  ],
  "cabin-lights": [
    "super-bright-led-interior-dome-lights",
    "premium-auto-led-interior-light-kit",
    "led-festoon-bulbs-31mm-21-led",
    "premium-led-festoon-bulbs-cob",
  ],
  "turn-signal": [],
  "dynamic-side-mirrors": [],
  "license-plate": [],
  "brake-lights": [],
  "fender-lights": [],
  "reverse-lights": [],
  "motorcycle-leds": ["rego-motorcycle-led-headlight", "liu-hjg-j-c20-bike-light"],
};

/* LIU HJG range (2026-12-28): the LIU HJG models the shop sells, by the maker's model code,
   shown on /collections/liu-hjg-fog-lights/. Only a model with a product page (productSlug)
   has a price on the site, and that price comes from its product above; the others are named
   with a WhatsApp link to ask the price. Nothing more is recorded about those models: add no
   watts, lumens, waterproof rating or colours here until they are read off the light or its box. */
export interface LiuHjgModel {
  /** The maker's model code, as printed. */
  model: string;
  /** What the light is, in a few plain words. */
  type: string;
  soldAs: "Pair" | "Single piece";
  /** Slug of the model's product page, when it has one. */
  productSlug?: string;
}

export const LIU_HJG_MODELS: readonly LiuHjgModel[] = [
  { model: "H-P116", type: "Fog light, 4 lens", soldAs: "Pair", productSlug: "liu-hjg-projector-fog-lights-4-lens" },
  { model: "JG-P107", type: "Fog light, dual projector", soldAs: "Pair" },
  { model: "H-P115", type: "Fog light, 3 lens", soldAs: "Pair", productSlug: "liu-hjg-h-p115-3-lens-fog-light" },
  { model: "H-S48", type: "Fog light, 3 lens", soldAs: "Pair" },
  { model: "S124", type: "Fog light, 3 lens with fan", soldAs: "Pair", productSlug: "liu-hjg-s124-3-lens-fog-light" },
  { model: "H-S99", type: "Slim mini projector light", soldAs: "Pair" },
  { model: "J-JC34", type: "LED fog light, 10 LED", soldAs: "Single piece" },
  { model: "J-C22", type: "LED fog light, 5 LED", soldAs: "Single piece" },
  { model: "J-C21", type: "LED fog light, 4 LED", soldAs: "Single piece" },
  { model: "J-C20", type: "LED fog light, 3 LED", soldAs: "Single piece", productSlug: "liu-hjg-j-c20-bike-light" },
  { model: "J-C10", type: "LED fog light", soldAs: "Single piece" },
  { model: "J-C11", type: "LED fog light", soldAs: "Single piece" },
];

/** Live products in a collection (slugs that no longer exist are ignored). */
export const collectionProducts = (collectionId: string): Product[] => {
  const slugs = COLLECTION_PRODUCT_SLUGS[collectionId] ?? [];
  return ACTIVE_PRODUCTS_DATA.filter((p) => slugs.includes(p.slug));
};

/* Hot Deals (2026-11-16, sumair): the 5 flagship headlight kits shown in the
   homepage Hot Deals box. Moved here from HeroSection.tsx 2026-11-18 so the
   list lives in ONE place — HeroSection AND the cart drawer (Hot Deal sale
   countdown banner) both import it from here. */
export const HOT_DEAL_SLUGS: readonly string[] = [
  "mother-6-copper-led-headlights",
  "rego-4-copper-h4-golden-box",
  "b-pro-8-copper-led-headlights",
  "rego-racing-h4-led-headlights",
  "ktm-ai-led-headlight",
];
