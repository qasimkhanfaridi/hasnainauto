export interface VehicleSpec {
  make: string;
  model: string;
  years: string;
  headlight: string;
  fog: string;
}

/* Fitment data: the headlight and fog sockets of each car the shop has a record for,
   and the lookup that matches a Make / Model / Year pick to a record.
   Moved here on 2026-12-25 from src/components/VehicleSocketFinderHero.tsx, so that
   src/context/VehicleContext.tsx and src/utils/fitment.ts can read it without an import
   cycle (the finder component imports the vehicle context). The data is unchanged; the
   Honda City line of the lookup was corrected (see findFitment), and findFitments and
   coversYear are new.
   The old recommended-product fields were removed 2026-11-16 when all products were
   taken off the site. The per-car "reason" marketing lines were removed 2026-12-08:
   they were claims beyond the approved trust facts (design-system.md section 9).
   src/data/vehicles.ts only carries the Make / Model / Year lists. */
export const FITMENT_DATABASE: VehicleSpec[] = [
  // Suzuki
  {
    make: "Suzuki",
    model: "Alto (660cc)",
    years: "2019 – Present",
    headlight: "H4 (Dual Beam)",
    fog: "N/A (Standard Bumper)"
  },
  {
    make: "Suzuki",
    model: "Cultus (New Shape)",
    years: "2017 – Present",
    headlight: "H4 (Dual Beam)",
    fog: "H11 / H8"
  },
  {
    make: "Suzuki",
    model: "Wagon R (PKDM)",
    years: "2014 – Present",
    headlight: "H4 (Dual Beam)",
    fog: "H11"
  },
  {
    make: "Suzuki",
    model: "Swift (Old Shape)",
    years: "2010 – 2021",
    headlight: "H4 (Dual Beam)",
    fog: "H11"
  },
  {
    make: "Suzuki",
    model: "Mehran / Bolan / Ravi",
    years: "All Years",
    headlight: "H4 (Dual Beam)",
    fog: "N/A"
  },

  // Toyota
  {
    make: "Toyota",
    model: "Corolla GLi / XLi / Altis 1.6",
    years: "2014 – 2020",
    headlight: "Low: 9006 / H11 · High: 9005 (HB3)",
    fog: "H11"
  },
  {
    make: "Toyota",
    model: "Corolla Grande",
    years: "2014 – 2020",
    headlight: "High Beam: 9005 (HB3)",
    fog: "H11"
  },
  {
    make: "Toyota",
    model: "Yaris (Base / ATIV)",
    years: "2020 – Present",
    headlight: "H4 (Dual Beam)",
    fog: "H11"
  },
  {
    make: "Toyota",
    model: "Hilux Revo / Fortuner",
    years: "2016 – Present",
    headlight: "Low: H11 · High: 9005 (HB3)",
    fog: "H11"
  },

  // Honda
  {
    make: "Honda",
    model: "Civic X (10th Gen Oriel)",
    years: "2016 – 2021",
    headlight: "Low: H11 · High: 9005 (HB3)",
    fog: "H11"
  },
  {
    make: "Honda",
    model: "Civic Rebirth (9th Gen)",
    years: "2012 – 2016",
    headlight: "Low: 9006 · High: 9005",
    fog: "H11"
  },
  {
    make: "Honda",
    model: "City (i-DSI / i-VTEC 2009–2021)",
    years: "2009 – 2021",
    headlight: "H4 (Dual Beam)",
    fog: "H11"
  },
  {
    make: "Honda",
    model: "City (New Shape 6th Gen)",
    years: "2021 – Present",
    headlight: "H4 (Dual Beam)",
    fog: "H11"
  },

  // Kia & Hyundai
  {
    make: "Kia & Hyundai",
    model: "Kia Sportage Alpha",
    years: "2019 – Present",
    headlight: "Low/High: 9005 (HB3)",
    fog: "H11"
  },
  {
    make: "Kia & Hyundai",
    model: "Hyundai Tucson GL",
    years: "2020 – Present",
    headlight: "Low/High: 9005 (HB3)",
    fog: "N/A"
  }
];

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Match a repo Make/Model pick to the fitment database (fuzzy: "Alto" matches "Alto (660cc)", "Fortuner" matches "Hilux Revo / Fortuner"). */
const MODEL_ALIASES: Record<string, string> = {
  "new alto 660cc": "alto 660cc", "cultus": "cultus new shape", "new cultus": "cultus new shape",
  "old cultus": "mehran bolan ravi", "khyber": "mehran bolan ravi", "every": "mehran bolan ravi",
  "bolan": "mehran bolan ravi", "mehran": "mehran bolan ravi", "swift": "swift old shape",
  "wagon r": "wagon r pkdm", "corolla": "corolla gli xli altis 1 6", "grande": "corolla grande",
  "yaris": "yaris base ativ", "fortuner": "hilux revo fortuner", "hilux revo": "hilux revo fortuner",
  "sportage": "kia sportage alpha", "tucson": "hyundai tucson gl",
};
export function findFitment(make: string, model: string, year?: number): VehicleSpec | undefined {
  const mo = norm(model);
  // Year decides the generation for Civic / City (same dropdown name, different sockets).
  if (mo === "civic" && year) {
    if (year >= 2016 && year <= 2021) return FITMENT_DATABASE.find((v) => v.model.includes("Civic X"));
    if (year >= 2012 && year <= 2015) return FITMENT_DATABASE.find((v) => v.model.includes("Rebirth"));
    return undefined;
  }
  if (mo === "city" && year) {
    // "City (New Shape": the bare words "New Shape" matched "Cultus (New Shape)" first, so a
    // Honda City from 2021 was answered with the Suzuki Cultus record (corrected 2026-12-25).
    return FITMENT_DATABASE.find((v) => v.model.includes(year >= 2021 ? "City (New Shape" : "i-DSI"));
  }
  const target = MODEL_ALIASES[mo] ?? mo;
  return FITMENT_DATABASE.find((v) => norm(v.model) === target || norm(v.model).includes(target) || target.includes(norm(v.model)));
}
/**
 * Every record the site has for a model, for when no year is known (the Shop by Car page
 * asks for make and model only). Civic and City have one record per generation.
 */
export function findFitments(make: string, model: string): VehicleSpec[] {
  const mo = norm(model);
  if (!mo) return [];
  if (mo === "civic") return FITMENT_DATABASE.filter((v) => v.model.includes("Civic"));
  if (mo === "city") return FITMENT_DATABASE.filter((v) => v.model.startsWith("City ("));
  const one = findFitment(make, model);
  return one ? [one] : [];
}

/** Does the record's own "years" text ("2014 – 2020", "2019 – Present", "All Years") cover this year? */
export function coversYear(spec: VehicleSpec, year: number): boolean {
  const range = spec.years.match(/(\d{4})\D+(\d{4}|Present)/i);
  if (!range) return true; // "All Years"
  const from = Number(range[1]);
  const to = /present/i.test(range[2]) ? Infinity : Number(range[2]);
  return year >= from && year <= to;
}

/**
 * The first headlight socket of the record that the shop sells kits in (the home page
 * finder links "View matching LEDs" to it). A car whose own socket the shop has no kit
 * for gives undefined, and the finder then links to the "fits my car" list instead.
 */
export function firstSocket(spec?: VehicleSpec): string | undefined {
  return spec?.headlight.match(/H4|H11|9005|9006/)?.[0];
}
