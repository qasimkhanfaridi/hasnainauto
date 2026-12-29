import React from "react";
import Link from "next/link";
import { FITMENT_DATABASE } from "@/data/fitment";
import { ACTIVE_PRODUCTS_DATA } from "@/data/products";
import { HEADLIGHT_SOCKETS, productHeadlightSockets } from "@/utils/productSpecs";

/**
 * The text under the car finder on /shop-by-car/ (29 Dec 2026). The finder itself shows only the
 * makes until someone taps, so the page had almost nothing to read. The bulb sizes are the shop's
 * own records (src/data/fitment.ts, the same ones the finder uses) and the kits are read from
 * each product's "Socket" specification: nothing is typed twice.
 */
const kitsFor = (socket: string) => ACTIVE_PRODUCTS_DATA.filter((p) => productHeadlightSockets(p).includes(socket));
const none = (fog: string) => /^N\/A/i.test(fog);

const NOT_SOCKET = [
  ["Car poshish and seat covers", "/collections/car-poshish-seat-covers/", "are made to order for your car model"],
  ["Floor mats", "/collections/floor-mats/", "come in sets for popular cars, SUVs and 4x4s"],
  ["Dashboard mats", "/collections/dashboard-mats/", "are made for the dashboard of your model"],
  ["Car top covers", "/collections/car-covers/", "come in sizes from small hatchbacks to SUVs"],
  ["Airpress", "/collections/air-press/", "is chosen by your car model"],
] as const;

export function BulbSizeGuide() {
  const th = "px-2.5 sm:px-3.5 py-3 font-display text-xs font-semibold uppercase tracking-[.16em] text-ink-3";
  const td = "px-2.5 sm:px-3.5 py-3 text-[15px] font-medium text-ink";
  const sockets = HEADLIGHT_SOCKETS.filter((s) => kitsFor(s).length > 0);
  return (
    <section className="ns-page ns-well" id="bulb-sizes" aria-labelledby="bulbSizes">
      <div className="ns-wrap">
        <div className="ns-desc">
          <h2 className="ns-grp-hd" id="bulbSizes">
            Headlight and fog light bulb sizes by car
          </h2>
          <p>
            Before you buy LED headlights, check which bulb your car takes. These are the sizes in our records for {FITMENT_DATABASE.length}{" "}
            common cars in Pakistan. H4 is one bulb for both low and high beam. H11, 9005 (HB3) and 9006 are single-beam bulbs.
          </p>
        </div>
        <div className="mt-4 overflow-x-auto" role="region" aria-labelledby="bulbSizes" tabIndex={0}>
          <div className="ns-table">
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">Headlight and fog light bulb size for each car model</caption>
              <thead>
                <tr>
                  {["Car", "Headlight", "Fog light"].map((name) => (
                    <th key={name} scope="col" className={th}>
                      {name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {FITMENT_DATABASE.map((v) => (
                  <tr key={`${v.make} ${v.model}`} className="border-t border-line">
                    <th scope="row" className={td}>
                      {v.make.includes("&") ? v.model : `${v.make} ${v.model}`}
                      <small className="block text-[13px] font-normal text-ink-3">{v.years}</small>
                    </th>
                    <td className={td}>{v.headlight}</td>
                    <td className={td}>{none(v.fog) ? "None on record" : v.fog}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="ns-desc">
          <p>
            Models change during their years, and a used car may have had its lamps changed. Read the marking on your old bulb before you
            order, or send us your car model and year on WhatsApp.
          </p>
          <h3>LED kits for each bulb size</h3>
          <ul>
            {sockets.map((s) => (
              <li key={s}>
                <b>{s}:</b>{" "}
                {kitsFor(s).map((p, i) => (
                  <React.Fragment key={p.slug}>
                    {i > 0 && ", "}
                    <Link href={`/product/${p.slug}/`} className="underline underline-offset-[3px] hover:text-price">
                      {p.name}
                    </Link>
                  </React.Fragment>
                ))}
              </li>
            ))}
          </ul>
          <p>
            Parking, number plate and cabin lights use smaller bulbs: see{" "}
            <Link href="/collections/t10-parking-lights/" className="underline underline-offset-[3px] hover:text-price">
              T10 bulbs
            </Link>{" "}
            and{" "}
            <Link href="/collections/interior-led-lights/" className="underline underline-offset-[3px] hover:text-price">
              interior LED lights
            </Link>
            .
          </p>
          <h3>Other things that must match your car</h3>
          <ul>
            {NOT_SOCKET.map(([name, href, text]) => (
              <li key={href}>
                <Link href={href} className="underline underline-offset-[3px] hover:text-price">
                  {name}
                </Link>{" "}
                {text}.
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
