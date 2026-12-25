import type { Product } from "@/data/products";
import { coversYear, findFitment, findFitments, type VehicleSpec } from "@/data/fitment";
import { HEADLIGHT_SOCKETS, productHeadlightSockets } from "@/utils/productSpecs";

/**
 * Does this product fit this car? ONE rule (2026-12-25) for the three places that
 * ask: the "Fits your car?" box on the product page, the "Fits my car only" filter
 * on /shop/ and the list on /shop-by-car/ (the last two through isCompatible in
 * src/context/VehicleContext.tsx).
 *
 * - A product with no headlight socket (covers, mats, T10 and festoon bulbs, light
 *   bars) fits every car.
 * - A headlight kit fits when one of the sockets it is sold in (its "Socket"
 *   specification, read by productHeadlightSockets) is one of the car's headlight
 *   or fog sockets (the car's record in src/data/fitment.ts).
 * - When the site has no record for the car, the answer is "norecord": the product
 *   page asks the customer to confirm on WhatsApp, and the lists keep the kit. A record
 *   counts only for the years written on it: a 2023 Corolla is not answered from the
 *   2014 to 2020 record.
 * - With no year (Shop by Car asks for make and model only) every record of the model
 *   is read, and a kit is hidden only when it fits none of them.
 *
 * Until this date the lists showed every kit for every car, so a kit sold only in
 * H4 was listed, with an Order button, for a car that takes H11 or 9005.
 */
export type FitVerdict =
  | { kind: "fits"; needsNoSocket: boolean; match?: VehicleSpec }
  | { kind: "nofit"; match: VehicleSpec }
  | { kind: "norecord" };

/** The headlight sockets named in a car's record, headlight and fog together. */
export function carSockets(match: VehicleSpec): string[] {
  const text = `${match.headlight} ${match.fog}`.toUpperCase();
  // Whole words only, the same reading as productHeadlightSockets.
  return HEADLIGHT_SOCKETS.filter((socket) => new RegExp(`\\b${socket}\\b`).test(text));
}

export function fitVerdict(product: Product, make: string, model: string, year?: number): FitVerdict {
  // No model, no lookup: findFitment would match an empty name to the first record.
  const hasModel = Boolean(model?.trim());
  const kitSockets = productHeadlightSockets(product);
  if (kitSockets.length === 0) {
    return { kind: "fits", needsNoSocket: true, match: hasModel ? findFitment(make, model, year) : undefined };
  }
  if (!hasModel) return { kind: "norecord" };
  let records: VehicleSpec[];
  if (year) {
    const one = findFitment(make, model, year);
    records = one && coversYear(one, year) ? [one] : [];
  } else {
    records = findFitments(make, model);
  }
  if (records.length === 0) return { kind: "norecord" };
  const fit = records.find((record) => kitSockets.some((s) => carSockets(record).includes(s)));
  return fit ? { kind: "fits", needsNoSocket: false, match: fit } : { kind: "nofit", match: records[0] };
}

/** For product lists: hide a product only when the site knows it does not fit the car. */
export const shownForCar = (product: Product, make: string, model: string, year?: number): boolean =>
  fitVerdict(product, make, model, year).kind !== "nofit";
