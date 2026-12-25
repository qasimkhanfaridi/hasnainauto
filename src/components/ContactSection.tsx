import React from "react";
import Image from "next/image";
import { ArrowRight, Clock, MapPin, Navigation, Phone, Star } from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import { GoogleRating } from "@/components/GoogleRating";
import { WhatsAppIcon } from "@/components/ui/icons";

/**
 * WALK IN TODAY (Night Showroom dark band, 2026-12-07): showroom photo with
 * the address plaque, info list (address, hours, phone, the shop's Google
 * rating), Call / WhatsApp / Get directions, and the
 * live Google map inside the map frame (the whole frame opens Google Maps).
 * Every fact comes from src/config/business.ts.
 */
const { address, phone, phoneRaw, whatsapp, whatsappRaw, googleMapsUrl, googleMapsEmbed, openingHours, reviews } = BUSINESS_CONFIG;

const visitWhatsAppUrl = `https://wa.me/${whatsappRaw}?text=${encodeURIComponent(
  "Assalam-o-Alaikum Hasnain Auto, I want to visit your shop in Saddar. Please share location."
)}`;

export const ContactSection: React.FC = () => {
  return (
    <section className="ns-walkin" id="visit" aria-labelledby="visitTitle">
      <div className="ns-wrap ns-walkin__grid">
        <div className="ns-walkin__photo">
          <Image
            src="/images/walk-in-today-civic-x-black.jpg"
            alt="Black Honda Civic with LED headlights on, parked outside the Hasnain Auto showroom at night in Saddar, Rawalpindi"
            fill
            sizes="(min-width: 1024px) 58vw, (min-width: 768px) 50vw, 100vw"
          />
          <div className="ns-walkin__sign">
            <MapPin className="ns-i" aria-hidden="true" />
            <div>
              <b>
                {address.area} {address.city} Showroom
              </b>
              <small>
                {address.line1}, {address.street}
              </small>
            </div>
          </div>
        </div>

        <div>
          <p className="ns-eyebrow">
            <i className="ns-slashes" aria-hidden="true" />
            {address.city} Showroom
          </p>
          <h2 className="ns-h2" id="visitTitle">
            Walk in <em>Today</em>
          </h2>
          <i className="ns-drl" aria-hidden="true" />
          <p className="ns-walkin__lead">
            Our walk-in showroom and workshop in {address.area}, {address.city}. LED lights are fitted free, with beam
            calibration, at the workshop.
          </p>

          <ul className="ns-info">
            <li>
              <MapPin className="ns-i" aria-hidden="true" />
              <div>
                <b>Address</b>
                <span>{address.full}</span>
              </div>
            </li>
            <li>
              <Clock className="ns-i" aria-hidden="true" />
              <div>
                <b>Opening hours</b>
                <span>
                  {`${openingHours.days}: ${openingHours.hours}`}
                </span>
              </div>
            </li>
            <li>
              <WhatsAppIcon className="ns-i ns-i--f" />
              <div>
                <b>WhatsApp / Call</b>
                <span>
                  <a href={`tel:${phoneRaw}`}>{phone}</a>
                  {whatsapp !== phone && (
                    <>
                      {" · "}
                      <a href={`https://wa.me/${whatsappRaw}`} target="_blank" rel="noopener noreferrer">
                        {whatsapp}
                      </a>
                    </>
                  )}
                </span>
              </div>
            </li>
            {/* The shop's Google rating, with a link to the reviews (numbers: business.ts). */}
            {reviews && (
              <li>
                <Star className="ns-i" aria-hidden="true" />
                <div>
                  <b>{reviews.label} rating</b>
                  <GoogleRating as="span" />
                </div>
              </li>
            )}
          </ul>

          <div className="ns-walkin__cta">
            <a className="ns-btn ns-btn--chrome" href={`tel:${phoneRaw}`}>
              <Phone className="ns-i" aria-hidden="true" />
              Call
            </a>
            <a className="ns-btn ns-btn--wa" href={visitWhatsAppUrl} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon className="ns-i ns-i--f" />
              WhatsApp
            </a>
            <a className="ns-btn ns-btn--primary ns-btn--tail" href={googleMapsUrl} target="_blank" rel="noopener noreferrer">
              Get directions
              <Navigation className="ns-i" aria-hidden="true" />
            </a>
          </div>

          <a
            className="ns-map ns-map--live"
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open Hasnain Auto on Google Maps"
          >
            <iframe
              title="Hasnain Auto Saddar location map"
              src={googleMapsEmbed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              tabIndex={-1}
              aria-hidden="true"
            />
            <span className="ns-map__cta">
              <span>
                {address.market}, {address.line1.split(",")[0]}
              </span>
              <b>
                Open map <ArrowRight className="ns-i" aria-hidden="true" />
              </b>
            </span>
          </a>
        </div>
      </div>
    </section>
  );
};
