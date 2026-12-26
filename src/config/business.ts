export interface BusinessConfig {
  name: string;
  shortName: string;
  tagline: string;
  subTagline: string;
  address: {
    line1: string;
    market: string;
    street: string;
    area: string;
    city: string;
    country: string;
    full: string;
  };
  phone: string;
  phoneRaw: string;
  whatsapp: string;
  whatsappRaw: string; // for wa.me links
  social: {
    facebook: string;
    instagram: string;
    tiktok: string;
    youtube: string;
  };
  googleMapsUrl: string;
  googleMapsEmbed: string;
  geo: {
    latitude: number;
    longitude: number;
  };
  openingHours: {
    /** The days the hours apply to, as shown to visitors. */
    days: string;
    /** The hours as shown to visitors. */
    hours: string;
    /** The same days and hours for the structured data Google reads (layout.tsx). 24-hour times. */
    daysOfWeek: string[];
    opens: string;
    closes: string;
  };
  currency: {
    symbol: string;
    code: string;
  };
  payments: {
    cod: {
      enabled: boolean;
      title: string;
      subtitle: string;
      notice: string;
    };
    bankTransfer: {
      enabled: boolean;
      title: string;
      subtitle: string;
      bankName: string;
      accountTitle: string;
      accountNumber: string;
      iban: string;
      branch: string;
      instructions: string;
    };
    jazzCash: {
      enabled: boolean;
      title: string;
      subtitle: string;
      accountTitle: string;
      accountNumber: string;
      instructions: string;
    };
  };
  delivery: {
    standardFee: number;
    freeDeliveryThreshold: number;
    storePickupAddress: string;
  };
  /**
   * The SHOP's rating on its own Google listing (googleMapsUrl). It is shown as plain text
   * with a link to the listing (src/components/GoogleRating.tsx) and is never put into
   * structured data: Google does not allow a shop to mark up a rating copied from elsewhere.
   */
  reviews?: {
    rating: number;
    reviewCount: number;
    /** Where the rating is from, as shown to visitors. */
    label: string;
    /** The day the two numbers were read from the listing (YYYY-MM-DD). */
    readOn: string;
  };
  meta: {
    title: string;
    description: string;
    keywords: string[];
    siteUrl: string;
  };
}

export const BUSINESS_CONFIG: BusinessConfig = {
  name: "Hasnain Auto Decoration & Accessories",
  shortName: "Hasnain Auto",
  tagline: "LED Headlights & Car Lights",
  subTagline: "Rego & Copper LED · Saddar Rawalpindi · COD Pakistan",
  address: {
    line1: "1st Floor, Azhar Shaheed Auto Market",
    market: "Azhar Shaheed Auto Market",
    street: "Kashmir Road",
    area: "Saddar",
    city: "Rawalpindi",
    country: "Pakistan",
    full: "1st Floor, Azhar Shaheed Auto Market, Kashmir Road, Saddar, Rawalpindi, Pakistan",
  },
  phone: "+92 312 5127096",
  phoneRaw: "+923125127096",
  whatsapp: "+92 312 5127096",
  whatsappRaw: "923125127096",
  // The shop's own accounts (26 Dec 2026). The footer and the contact page show them as
  // "Follow us" (src/components/SocialLinks.tsx) and the structured data in src/app/layout.tsx
  // lists them in sameAs.
  social: {
    facebook: "https://www.facebook.com/profile.php?id=61556312902272",
    instagram: "https://www.instagram.com/hasnain_auto_716/",
    tiktok: "https://www.tiktok.com/@hasnain.naeem857",
    youtube: "https://www.youtube.com/@hasnainautodecoration4781",
  },
  // The shop's own Google Maps listing (link, embedded map and coordinates taken from the
  // listing on 25 Dec 2026). Before, the link was a text search for the market, the map showed
  // Kashmir Road and the coordinates were about 650 m from the shop. Change the three together.
  // The structured data in src/app/layout.tsx (geo, hasMap) reads them from here;
  // public/llms.txt repeats the coordinates by hand: change it too.
  googleMapsUrl: "https://www.google.com/maps?cid=6597047517634070515",
  googleMapsEmbed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3323.2942379445635!2d73.053761!3d33.5976693!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x38df95b643cff6a1%3A0x5b8d6bc3bef387f3!2sHasnain%20Auto%20Decoration%20Accesories!5e0!3m2!1sen!2s!4v1798146156692!5m2!1sen!2s",
  geo: {
    latitude: 33.5976693,
    longitude: 73.053761,
  },
  // Owner, 22 Dec 2026: open every day, 10 AM to 8 PM (the site said Mon–Sat 10:30 AM–10 PM
  // and Sun 1–8 PM before). Change all five lines together: days/hours are what visitors
  // read, daysOfWeek/opens/closes are what Google reads. public/llms.txt repeats the hours
  // by hand: change it too. Keep the Google Business Profile on the same hours.
  openingHours: {
    days: "Every day",
    hours: "10:00 AM – 8:00 PM",
    daysOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    opens: "10:00",
    closes: "20:00",
  },
  currency: {
    symbol: "Rs.",
    code: "PKR",
  },
  payments: {
    cod: {
      enabled: true,
      title: "Cash on Delivery (COD)",
      subtitle: "Pay in cash upon arrival at your doorstep",
      notice: "Available across Pakistan via courier. Our dispatch team will call your number to verify before dispatch.",
    },
    bankTransfer: {
      enabled: true,
      title: "Bank Account / Online Transfer",
      subtitle: "Transfer via Raast, IBFT or Mobile Banking App",
      bankName: "Meezan Bank Ltd",
      accountTitle: "Hasnain Auto Decoration",
      accountNumber: "02010108928371",
      iban: "PK45MEZN0002010108928371",
      branch: "Kashmir Road Saddar Branch, Rawalpindi",
      instructions: "Transfer the exact total amount via your banking app, then enter your Transaction ID (TID) below.",
    },
    jazzCash: {
      enabled: true,
      title: "JazzCash Mobile Account",
      subtitle: "Instant mobile payment via JazzCash App or *786#",
      accountTitle: "Hasnain Auto",
      accountNumber: "0312-5127096",
      instructions: "Send payment to JazzCash account 0312-5127096 (Hasnain Auto) and enter the TID/Reference number below.",
    },
  },
  // Read on the shop's Google listing on 25 Dec 2026 (owner): 4.7 stars from 122 reviews.
  // The numbers move: read them again on the listing, change rating, reviewCount and readOn
  // together, and nowhere else (every page shows them through GoogleRating.tsx).
  reviews: {
    rating: 4.7,
    reviewCount: 122,
    label: "Google",
    readOn: "2026-12-25",
  },
  delivery: {
    // Owner, 22 Dec 2026: delivery is free from Rs 3,000, otherwise Rs 250. The site reads
    // both numbers through src/utils/delivery.ts. Two files repeat them by hand: change
    // public/llms.txt and docs/design-system.md too.
    standardFee: 250,
    freeDeliveryThreshold: 3000,
    storePickupAddress: "1st Floor, Azhar Shaheed Auto Market, Kashmir Road, Saddar, Rawalpindi",
  },
  meta: {
    title: "Custom Car Poshish, Seat Covers & Auto Accessories Pakistan | Hasnain Auto Rawalpindi",
    description:
      "Pakistan's trusted custom car poshish & seat covers with 5-year stitching warranty. Hand-fitted leather seat covers, 5D/TPE floor mats, car covers & copper LED headlights. Walk-in Rawalpindi or COD delivery Lahore, Karachi, Islamabad & all Pakistan. Call 0312-5127096.",
    keywords: [
      "Hasnain Auto",
      "Hasnain Auto Decoration",
      "Hasnain Auto Rawalpindi",
      "Hasnain Auto Decoration Accessories",
      "Hasnain Car Poshish Center",
      "car poshish Pakistan",
      "custom car poshish",
      "car seat covers Pakistan",
      "leather seat covers Pakistan",
      "custom seat covers Pakistan",
      "car poshish price Pakistan",
      "poshish Rawalpindi",
      "poshish Islamabad",
      "poshish Lahore",
      "poshish Karachi",
      "car seat covers Rawalpindi",
      "car seat covers Lahore",
      "car seat covers Karachi",
      "car seat covers Islamabad",
      "Toyota Corolla poshish",
      "Honda Civic seat covers",
      "Suzuki Alto poshish",
      "car accessories Pakistan",
      "car decoration Pakistan",
      "car accessories Rawalpindi",
      "auto accessories Saddar Rawalpindi",
      "5D floor mats Pakistan",
      "TPE floor mats Pakistan",
      "all weather car mats Pakistan",
      "LED headlights Pakistan",
      "copper LED headlights Pakistan",
      "LED headlights Rawalpindi",
      "LED headlights Islamabad",
      "waterproof car cover Pakistan",
      "car top cover Pakistan",
      "car top cover Rawalpindi",
      "car airpress Pakistan",
      "door visors Pakistan",
      "TXR airpress Pakistan",
      "dashboard mat Pakistan",
      "laser cut dashboard mat Pakistan",
      "car window curtains Pakistan",
      "car accessories cash on delivery Pakistan",
      "car accessories COD Pakistan",
      "Azhar Shaheed Auto Market Kashmir Road",
    ],
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://hasnainauto.com",
  },
};
