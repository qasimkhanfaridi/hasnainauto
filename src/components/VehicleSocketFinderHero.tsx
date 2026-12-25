"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, RotateCcw, Search, ShieldCheck, Wrench } from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import { VEHICLE_DATABASE as VEHICLE_MAKES, YEARS_LIST } from "@/data/vehicles";
import { findFitment, firstSocket, type VehicleSpec } from "@/data/fitment";
import { useVehicle } from "@/context/VehicleContext";
import { HEADLIGHT_SOCKETS } from "@/utils/productSpecs";
import { BeamIcon, WhatsAppIcon } from "@/components/ui/icons";

// The socket buttons: the sockets the shop sells kits in, from the one list in productSpecs.ts.
const SOCKETS = HEADLIGHT_SOCKETS;

/**
 * SELECT YOUR VEHICLE (Night Showroom, 2026-12-07): the dark console panel
 * from the mockup. Make / model / year come from src/data/vehicles.ts; the
 * socket answer comes from src/data/fitment.ts. Search saves the car to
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
