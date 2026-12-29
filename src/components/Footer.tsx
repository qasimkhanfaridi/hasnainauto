import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Banknote, Clock, MapPin, Phone } from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import { NAV_EXTRA_PAGES, NAV_GROUPS } from "@/config/navigation";
import { Slashes, WhatsAppIcon } from "@/components/ui/icons";
import { SocialLinks } from "@/components/SocialLinks";

/*
 * Site footer, Night Showroom (2026-12-07): spec docs/design-system.md
 * section 5, markup from docs/mockup-night-showroom/index.ns.html.
 * Categories come from src/config/navigation.ts; every store fact from
 * src/config/business.ts.
 */

const { address, openingHours, payments } = BUSINESS_CONFIG;
/** "+923125127096" -> "0312-5127096" */
const PHONE_LOCAL = `0${BUSINESS_CONFIG.phoneRaw.slice(3, 6)}-${BUSINESS_CONFIG.phoneRaw.slice(6)}`;

const PAYMENT_PILLS = [
  payments.cod.enabled && "Cash on Delivery",
  payments.bankTransfer.enabled && payments.bankTransfer.bankName.replace(/\s+Ltd\.?$/i, ""),
  payments.jazzCash.enabled && "JazzCash",
].filter((p): p is string => Boolean(p));

const groupLabel = (id: string, name: string) => (id === "lighting" ? "Lighting" : name);

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const lastGroup = NAV_GROUPS.length - 1;

  return (
    <footer className="ns-ftr">
      <div className="ns-wrap">
        <div className="ns-ftr__grid">
          <div className="ns-ftr__brand">
            <Link className="ns-brand" href="/" aria-label="Hasnain Auto, home">
              <Image
                className="ns-brand__badge"
                src="/images/hasnain-auto-logo-lockup.jpg"
                alt=""
                width={44}
                height={44}
                sizes="44px"
              />
              <span className="ns-brand__text">
                <span className="ns-brand__name ns-chrome">
                  HASNAIN <b>AUTO</b>
                </span>
                <span className="ns-brand__sub">Decoration Accessories</span>
              </span>
            </Link>
            <p>
              Car accessories shop, LED lighting specialist and custom poshish workshop in {address.area},{" "}
              {address.city}. Cash on Delivery all over {address.country}.
            </p>
            <div className="ns-pay" role="list" aria-label="Payment methods">
              {PAYMENT_PILLS.map((pill, i) => (
                <span key={pill} role="listitem">
                  {i === 0 && payments.cod.enabled && <Banknote className="ns-i" aria-hidden="true" />}
                  {pill}
                </span>
              ))}
            </div>
          </div>

          {NAV_GROUPS.map((group, i) => (
            <nav className="ns-ftr__links" key={group.id} aria-label={`${groupLabel(group.id, group.name)} categories`}>
              <h3>
                <Slashes />
                {groupLabel(group.id, group.name)}
              </h3>
              {group.categories.map((cat) => (
                <Link key={cat.id} href={cat.href}>
                  {cat.name}
                </Link>
              ))}
              {/* Pages that are not menu categories (budget kits, the LIU HJG range) */}
              {NAV_EXTRA_PAGES.filter((page) => page.group === group.id).map((page) => (
                <Link key={page.slug} href={page.href}>
                  {page.name}
                </Link>
              ))}
              {i === lastGroup && (
                <>
                  <Link href="/shop">All Products</Link>
                  <Link href="/categories">All Categories</Link>
                  <Link href="/shop-by-car">Shop by Car</Link>
                  <Link href="/contact">About Us</Link>
                </>
              )}
            </nav>
          ))}

          <div className="ns-ftr__store">
            <h3>
              <Slashes />
              Store Info
            </h3>
            <ul>
              <li>
                <MapPin className="ns-i" aria-hidden="true" />
                <span>{address.full}</span>
              </li>
              <li>
                <Clock className="ns-i" aria-hidden="true" />
                <span>
                  {`${openingHours.days}: ${openingHours.hours}`}
                </span>
              </li>
              <li>
                <WhatsAppIcon className="ns-i ns-i--f" />
                <a
                  id="footer-whatsapp-now"
                  href={`https://wa.me/${BUSINESS_CONFIG.whatsappRaw}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp {PHONE_LOCAL}
                </a>
              </li>
              <li>
                <Phone className="ns-i" aria-hidden="true" />
                <a href={`tel:${BUSINESS_CONFIG.phoneRaw}`}>Call {PHONE_LOCAL}</a>
              </li>
            </ul>
            {/* The shop's social accounts (business.ts, social) */}
            <h3 className="ns-ftr__follow">
              <Slashes />
              Follow us
            </h3>
            <SocialLinks />
          </div>
        </div>

        <p className="ns-ftr__seo">
          {BUSINESS_CONFIG.name} is a car accessories shop, LED lighting specialist and custom poshish workshop at{" "}
          {address.full.replace(/, Pakistan$/, "")}. We stock low beam and high beam LED headlights, fog lights,
          parking lights, cabin and ambient lights, floor mats, car top covers, door visors, sunshades and car
          perfumes. Most LED lights carry a 1-Year Replacement Warranty, and our car headlight kits are Canbus error-free (except the M8 Pro and Blaze 2000), and
          are fitted free with beam calibration at our {address.area} workshop. Order online with Cash on Delivery
          all over {address.country}, or pay by Meezan Bank or JazzCash.
        </p>
        <div className="ns-ftr__copy">
          <span>
            &copy; {currentYear} {BUSINESS_CONFIG.name}. All rights reserved.
          </span>
          <span>
            {address.area}, {address.city} &middot; Cash on Delivery all over {address.country}
          </span>
        </div>
      </div>
    </footer>
  );
};
