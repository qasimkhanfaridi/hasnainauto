"use client";

import React, { useEffect, useRef, useState } from "react";
import { CheckCircle2, XCircle, HelpCircle, RotateCcw } from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import { VEHICLE_DATABASE as VEHICLE_MAKES, YEARS_LIST } from "@/data/vehicles";
import type { Product } from "@/data/products";
import { useVehicle } from "@/context/VehicleContext";
import { findFitment, type VehicleSpec } from "@/components/VehicleSocketFinderHero";
import { BeamIcon, WhatsAppIcon } from "@/components/ui/icons";

const HEADLIGHT_SOCKETS = ["H4", "H11", "9005", "9006", "H7"];
// Order = display order of "Product socket" (same as the socket choices on the page).
const ALL_SOCKETS = ["H4", "H11", "9005", "9006", "H7", "T10"];

/** Extract standard socket tokens (H4, H11, 9005...) from a spec string. */
function socketsOf(text?: string): string[] {
  if (!text) return [];
  const up = ` ${text.toUpperCase()} `;
  return ALL_SOCKETS.filter((t) => up.includes(` ${t}`) || up.includes(`${t} `) || up.includes(`/${t}`) || up.includes(`${t}/`));
}

type Verdict =
  | { kind: "fits"; universalNote?: string; match?: VehicleSpec }
  | { kind: "nofit"; match: VehicleSpec }
  | { kind: "norecord" };

function verdictFor(product: Product, make: string, model: string): Verdict {
  const productSockets = socketsOf(product.specifications?.Socket);
  const isHeadlightProduct = productSockets.some((s) => HEADLIGHT_SOCKETS.includes(s));
  if (!isHeadlightProduct) {
    // No headlight socket (interior / parking bulbs, festoon, light bars,
    // dome kits): universal fit, no vehicle socket needed.
    return { kind: "fits", universalNote: "Universal fit: no headlight socket needed", match: findFitment(make, model) };
  }
  const match = findFitment(make, model);
  if (!match) return { kind: "norecord" };
  const vehicleSockets = [...socketsOf(match.headlight), ...socketsOf(match.fog)];
  return productSockets.some((s) => vehicleSockets.includes(s)) ? { kind: "fits", match } : { kind: "nofit", match };
}

/**
 * FITS YOUR CAR? (product page, Night Showroom dark console 4.11): Make /
 * Model / Year + Verify, then a fits / does not fit / no record answer with
 * the car's sockets, running on Hasnain's own fitment data (the same data the
 * homepage finder uses). It starts from the vehicle saved in VehicleContext
 * when there is one, but never writes to it.
 */
export const ProductFitmentVerifier: React.FC<{ product: Product }> = ({ product }) => {
  const { selectedVehicle } = useVehicle();
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const prefilled = useRef(false);

  // Start from the saved vehicle (loaded from localStorage after mount).
  useEffect(() => {
    if (prefilled.current || !selectedVehicle?.make || !selectedVehicle.model) return;
    const makeData = VEHICLE_MAKES.find((v) => v.name.toLowerCase() === selectedVehicle.make.toLowerCase());
    const modelData = makeData?.models.find((v) => v.name.toLowerCase() === selectedVehicle.model.toLowerCase());
    if (!makeData || !modelData) return;
    prefilled.current = true;
    setMake(makeData.name);
    setModel(modelData.name);
    if (selectedVehicle.year) {
      setYear(String(selectedVehicle.year));
      setVerdict(verdictFor(product, makeData.name, modelData.name));
    }
  }, [selectedVehicle, product]);

  const makeData = VEHICLE_MAKES.find((v) => v.name === make);
  const models = makeData ? makeData.models : [];
  const modelData = models.find((v) => v.name === model);
  const years = modelData ? modelData.years : YEARS_LIST;

  const canVerify = Boolean(make && model && year);
  const vehicleLabel = `${make} ${model} ${year}`.trim();
  const productSockets = socketsOf(product.specifications?.Socket);

  const handleVerify = () => {
    if (canVerify) setVerdict(verdictFor(product, make, model));
  };
  const handleClear = () => {
    setMake("");
    setModel("");
    setYear("");
    setVerdict(null);
  };

  const whatsappUrl = `https://wa.me/${BUSINESS_CONFIG.whatsappRaw}?text=${encodeURIComponent(
    `Assalam-o-Alaikum Hasnain Auto! Please confirm if this product fits my car:\n` +
      `• Product: ${product.name}\n` +
      `• Car: ${vehicleLabel}`
  )}`;

  const carSockets = (m?: VehicleSpec) =>
    m ? (
      <p className="ns-fit__note">
        Your car: headlight {m.headlight}
        {m.fog ? `, fog ${m.fog}` : ""}
      </p>
    ) : null;

  return (
    <section className="ns-panel" aria-labelledby="fitTitle">
      <div className="ns-fit__hd">
        <span className="ns-trust__ic">
          <BeamIcon />
        </span>
        <div>
          <h2 className="ns-h3" id="fitTitle">
            Fits your car?
          </h2>
          <p>Check this product against your make and model.</p>
        </div>
      </div>

      {productSockets.length > 0 && (
        <div className="ns-fit__sockets">
          <span className="ns-label">Product socket</span>
          {productSockets.map((s) => (
            <span key={s} className="ns-socket">
              {s}
            </span>
          ))}
        </div>
      )}

      {!verdict && (
        <>
          <div className="ns-fit__form">
            <div className="ns-field">
              <label htmlFor="pfv-make">Make</label>
              <select
                id="pfv-make"
                className="ns-select"
                value={make}
                onChange={(e) => {
                  setMake(e.target.value);
                  setModel("");
                  setYear("");
                }}
              >
                <option value="">Select make</option>
                {VEHICLE_MAKES.map((m) => (
                  <option key={m.name} value={m.name}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="ns-field">
              <label htmlFor="pfv-model">Model</label>
              <select
                id="pfv-model"
                className="ns-select"
                value={model}
                onChange={(e) => {
                  setModel(e.target.value);
                  setYear("");
                }}
                disabled={!make}
              >
                <option value="">Select model</option>
                {models.map((v) => (
                  <option key={v.name} value={v.name}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="ns-field">
              <label htmlFor="pfv-year">Year</label>
              <select id="pfv-year" className="ns-select" value={year} onChange={(e) => setYear(e.target.value)} disabled={!model}>
                <option value="">Year</option>
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="ns-fit__acts">
            <button type="button" className="ns-btn ns-btn--primary" onClick={handleVerify} disabled={!canVerify}>
              Verify fitment
            </button>
            <button type="button" className="ns-btn ns-btn--chrome" onClick={handleClear}>
              Clear
            </button>
          </div>
        </>
      )}

      {verdict && (
        <>
          <p className="ns-fit__car">
            Your vehicle: <b className="text-white">{vehicleLabel}</b>
          </p>

          {verdict.kind === "fits" && (
            <div className="ns-fit__res is-yes" role="status">
              <CheckCircle2 className="ns-i" aria-hidden="true" />
              <div>
                <b>Fits your {model}</b>
                {verdict.universalNote && <span>{verdict.universalNote}</span>}
                {carSockets(verdict.match)}
              </div>
            </div>
          )}

          {verdict.kind === "nofit" && (
            <div className="ns-fit__res is-no" role="status">
              <XCircle className="ns-i" aria-hidden="true" />
              <div>
                <b>Does not fit your {model}</b>
                <span>
                  This product is {product.specifications?.Socket}; your car needs {verdict.match.headlight}.
                </span>
              </div>
            </div>
          )}

          {verdict.kind === "norecord" && (
            <div className="ns-fit__res" role="status">
              <HelpCircle className="ns-i" aria-hidden="true" />
              <div>
                <b>No socket record yet</b>
                <span>We don&apos;t have an exact socket record for this model. Confirm on WhatsApp and we will tell you the right fit.</span>
              </div>
            </div>
          )}

          <div className="ns-fit__acts">
            {verdict.kind === "norecord" && (
              <a className="ns-btn ns-btn--wa" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon className="ns-i ns-i--f" />
                Confirm fitment
              </a>
            )}
            <button type="button" className="ns-btn ns-btn--chrome" onClick={() => setVerdict(null)}>
              <RotateCcw className="ns-i" aria-hidden="true" />
              Change vehicle
            </button>
          </div>
        </>
      )}

      {product.vehicleCompatibility?.note && <p className="ns-fit__note">{product.vehicleCompatibility.note}</p>}
    </section>
  );
};
