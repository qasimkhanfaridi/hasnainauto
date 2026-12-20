"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, RotateCcw, Search, ShieldCheck, Wrench } from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import { VEHICLE_DATABASE as VEHICLE_MAKES, YEARS_LIST } from "@/data/vehicles";
import { useVehicle } from "@/context/VehicleContext";
import { BeamIcon, WhatsAppIcon } from "@/components/ui/icons";

export interface VehicleSpec {
  make: string;
  model: string;
  years: string;
  headlight: string;
  fog: string;
}

/* Fitment data only — the old recommended-product fields were removed
   2026-11-16 when all products were taken off the site. The per-car
   "reason" marketing lines were removed 2026-12-08: they were claims beyond
   the approved trust facts (design-system.md section 9).
   The repo src/data/vehicles.ts only carries Make / Model / Year lists,
   so the socket/fitment data stays here as before. */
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
    return FITMENT_DATABASE.find((v) => v.model.includes(year >= 2021 ? "New Shape" : "i-DSI"));
  }
  const target = MODEL_ALIASES[mo] ?? mo;
  return FITMENT_DATABASE.find((v) => norm(v.model) === target || norm(v.model).includes(target) || target.includes(norm(v.model)));
}
export function firstSocket(spec?: VehicleSpec): string | undefined {
  return spec?.headlight.match(/H4|H11|9005|9006|H7/)?.[0];
}

const SOCKETS = ["H4", "H11", "9005", "9006", "H7"] as const;

/**
 * SELECT YOUR VEHICLE (Night Showroom, 2026-12-07): the dark console panel
 * from the mockup. Make / model / year come from src/data/vehicles.ts; the
 * socket answer comes from FITMENT_DATABASE above. Search saves the car to
 * VehicleContext (header chip, WhatsApp order messages); the form starts
 * from the saved car. Phones: the form sits behind one toggle button so the
 * products show sooner; from 768px it is always open (CSS).
 */
export const VehicleSocketFinderHero: React.FC = () => {
  const { selectedVehicle, setSelectedVehicle, clearVehicle } = useVehicle();
  const [selectedMake, setSelectedMake] = useState<string>("");
  const [selectedModel, setSelectedModel] = useState<string>("");
  const [selectedYear, setSelectedYear] = useState<string>("");
  const [searched, setSearched] = useState(false);
  const [open, setOpen] = useState(false);
  const [match, setMatch] = useState<VehicleSpec | undefined>(undefined);
  const prefilled = useRef(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const makes = VEHICLE_MAKES.map((v) => v.name);
  const selectedMakeData = VEHICLE_MAKES.find((v) => v.name === selectedMake);
  const availableModels = selectedMakeData ? selectedMakeData.models : [];
  const selectedModelData = availableModels.find((v) => v.name === selectedModel);
  const availableYears = selectedModelData ? selectedModelData.years : YEARS_LIST;

  // Start from the car saved in VehicleContext (loaded from localStorage after mount).
  useEffect(() => {
    if (prefilled.current || !selectedVehicle?.make) return;
    const makeData = VEHICLE_MAKES.find((v) => v.name === selectedVehicle.make);
    if (!makeData) return;
    prefilled.current = true;
    setSelectedMake(makeData.name);
    if (makeData.models.some((m) => m.name === selectedVehicle.model)) {
      setSelectedModel(selectedVehicle.model);
      if (selectedVehicle.year) setSelectedYear(String(selectedVehicle.year));
    }
  }, [selectedVehicle]);

  // Search: glide down to the result dropdown; Clear glides back to the box.
  useEffect(() => {
    if (!searched) return;
    const t = setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 120);
    return () => clearTimeout(t);
  }, [searched, match]);

  const handleMakeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedMake(e.target.value);
    setSelectedModel("");
    setSelectedYear("");
    setSearched(false);
  };

  const handleModelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedModel(e.target.value);
    setSelectedYear("");
    setSearched(false);
  };

  const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedYear(e.target.value);
    setSearched(false);
  };

  const canSearch = Boolean(selectedMake && selectedModel && selectedYear);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSearch) return;
    setMatch(findFitment(selectedMake, selectedModel, Number(selectedYear)));
    setSearched(true);
    setSelectedVehicle({ make: selectedMake, model: selectedModel, year: Number(selectedYear) });
  };

  const hasSelection = Boolean(selectedMake || selectedModel || selectedYear || searched);
  const handleClear = () => {
    setSelectedMake("");
    setSelectedModel("");
    setSelectedYear("");
    setSearched(false);
    setMatch(undefined);
    clearVehicle();
    prefilled.current = true;
    setTimeout(() => panelRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 80);
  };

  const vehicleLabel = `${selectedMake} ${selectedModel}${selectedYear ? ` (${selectedYear})` : ""}`;

  const whatsappAskUrl = `https://wa.me/${BUSINESS_CONFIG.whatsappRaw}?text=${encodeURIComponent(
    `Assalam-o-Alaikum Hasnain Auto! Please confirm the LED headlight socket and best product for my car:\n` +
      `• Car: ${vehicleLabel}\n` +
      `• Please confirm 1-Year Warranty & Cash on Delivery!`
  )}`;

  return (
    <section className={`ns-finder${open ? " is-open" : ""}`} id="finder" aria-labelledby="finderTitle">
      <div className="ns-wrap">
        <div className="ns-finder__panel" ref={panelRef}>
          <div className="ns-finder__hd">
            <span className="ns-trust__ic">
              <BeamIcon />
            </span>
            <div>
              <h2 id="finderTitle">Select Your Vehicle</h2>
              <p>Make, model and year: we confirm the LED socket that fits.</p>
            </div>
          </div>

          <button
            className="ns-btn ns-btn--primary ns-finder__toggle"
            type="button"
            aria-expanded={open}
            aria-controls="finderForm"
            onClick={() => setOpen((v) => !v)}
          >
            <BeamIcon />
            Find LEDs for my car
            <ChevronDown className="ns-i" aria-hidden="true" />
          </button>

          <form className="ns-finder__form" id="finderForm" onSubmit={handleSearch}>
            <div className="ns-field">
              <label htmlFor="fMake">Make</label>
              <select className="ns-select" id="fMake" value={selectedMake} onChange={handleMakeChange}>
                <option value="">Select make</option>
                {makes.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div className="ns-field">
              <label htmlFor="fModel">Model</label>
              <select
                className="ns-select disabled:opacity-50"
                id="fModel"
                value={selectedModel}
                onChange={handleModelChange}
                disabled={!selectedMake}
              >
                <option value="">Select model</option>
                {availableModels.map((v) => (
                  <option key={v.name} value={v.name}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="ns-field">
              <label htmlFor="fYear">Year</label>
              <select
                className="ns-select disabled:opacity-50"
                id="fYear"
                value={selectedYear}
                onChange={handleYearChange}
                disabled={!selectedModel}
              >
                <option value="">Select year</option>
                {availableYears.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
            <button className="ns-btn ns-btn--primary ns-btn--tail" type="submit" disabled={!canSearch}>
              Search
              <Search className="ns-i" aria-hidden="true" />
            </button>
            <button className="ns-btn ns-btn--chrome ns-finder__clear" type="button" onClick={handleClear} disabled={!hasSelection}>
              <RotateCcw className="ns-i" aria-hidden="true" />
              Clear
            </button>
          </form>

          <div className="ns-sockets">
            <span className="ns-sockets__label">Know your socket?</span>
            <div className="ns-sockets__row">
              {SOCKETS.map((s) => (
                <Link key={s} className="ns-socket" href={`/shop?socket=${s}`}>
                  {s}
                </Link>
              ))}
            </div>
          </div>

          {/* Result: socket match, or "no record yet" with a WhatsApp ask. */}
          {searched && (
            <div className="ns-finder__result ns-finder__result--pop" ref={resultRef} aria-live="polite">
              {match ? (
                <>
                  <p className="ns-label">Socket match</p>
                  <h3 className="ns-h3 mt-2 text-white">
                    {match.make} {match.model}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-snug text-chrome-400">
                    Your car: <b className="font-semibold text-chrome-200">{vehicleLabel}</b> · Model range:{" "}
                    <b className="font-semibold text-chrome-200">{match.years}</b>
                  </p>
                  <dl className="ns-finder__sockets">
                    <div>
                      <dt>Headlight socket</dt>
                      <dd>{match.headlight}</dd>
                    </div>
                    <div>
                      <dt>Fog light socket</dt>
                      <dd>{match.fog}</dd>
                    </div>
                  </dl>
                  <ul className="ns-finder__notes">
                    <li>
                      <ShieldCheck className="ns-i" aria-hidden="true" />
                      <span>Headlight and fog sockets for this model. We confirm the fit on WhatsApp before dispatch.</span>
                    </li>
                    <li>
                      <Wrench className="ns-i" aria-hidden="true" />
                      <span>Free fitting and beam calibration at the Saddar workshop.</span>
                    </li>
                  </ul>
                </>
              ) : (
                <>
                  <h3 className="ns-h3 text-white">{vehicleLabel}</h3>
                  <p className="mt-2 text-[14px] leading-normal text-chrome-200">
                    We don&apos;t have an exact socket record saved for this model yet. Message us on WhatsApp and we
                    will confirm the right LED kit for your car.
                  </p>
                </>
              )}
              <div className="ns-finder__acts">
                <Link
                  className="ns-btn ns-btn--primary"
                  href={firstSocket(match) ? `/shop?socket=${firstSocket(match)}` : `/shop?make=${encodeURIComponent(selectedMake)}&model=${encodeURIComponent(selectedModel)}&year=${selectedYear}&compatible=true`}
                >
                  View matching LEDs
                </Link>
                <a className="ns-btn ns-btn--wa" href={whatsappAskUrl} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon className="ns-i ns-i--f" />
                  {match ? `Order for ${match.model}` : "Confirm fitment"}
                </a>
                <button className="ns-btn ns-btn--chrome" type="button" onClick={handleClear} disabled={!hasSelection}>
                  <RotateCcw className="ns-i" aria-hidden="true" />
                  Clear
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
