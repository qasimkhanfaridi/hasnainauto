"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Phone, MapPin, Share2 } from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import { ContactSection } from "@/components/ContactSection";
import { SocialLinks } from "@/components/SocialLinks";
import { WhatsAppIcon } from "@/components/ui/icons";

const SERVICES: { value: string; label: string }[] = [
  { value: "LED Headlights & Fog Lights", label: "LED Headlights & Fog Lights" },
  { value: "Custom Leather Seat Covers", label: "Custom Leather Seat Covers" },
  { value: "5D & TPE Floor Mats", label: "5D & TPE Floor Mats" },
  { value: "Multimedia Android Panel & Camera", label: "Multimedia Android Panel & Camera" },
  { value: "Exterior Styling & Mud Flaps", label: "Exterior Styling & Mud Flaps" },
  { value: "General Consultation & Fitting", label: "General Consultation & Fitting" },
];

/**
 * CONTACT (Night Showroom, 2026-12-07; spec section 6 "Contact / About page"):
 * dark title bar, the "Walk in today" block, then the message form in a well.
 * The form still opens WhatsApp with the same inquiry text.
 */
export default function ContactPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [vehicle, setVehicle] = useState("");
  const [service, setService] = useState("LED Headlights & Fog Lights");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;

    const inquiryText = [
      "Assalam-o-Alaikum Hasnain Auto,",
      "I would like to make an inquiry via your website:",
      `• Name: ${name}`,
      `• Phone/WhatsApp: ${phone}`,
      vehicle ? `• Vehicle: ${vehicle}` : null,
      `• Interest: ${service}`,
      message ? `• Message: ${message}` : null,
      "Please let me know availability and pricing. Thank you!"
    ].filter(Boolean).join("\n");

    const whatsappUrl = `https://wa.me/${BUSINESS_CONFIG.whatsappRaw}?text=${encodeURIComponent(inquiryText)}`;
    window.open(whatsappUrl, "_blank");
    setSubmitted(true);
  };

  return (
    <div className="ns-page">
      <header className="ns-pagehd">
        <div className="ns-wrap">
          <nav aria-label="Breadcrumb">
            <ol className="ns-crumbs">
              <li><Link href="/">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><span aria-current="page">Contact &amp; Location</span></li>
            </ol>
          </nav>
          <h1 className="ns-h1">
            Contact <em>us</em>
          </h1>
          <i className="ns-drl" aria-hidden="true" />
          <p className="ns-pagehd__meta">
            Visit our workshop in Saddar, Rawalpindi for fitting, or send us an inquiry for nationwide delivery and
            product guidance.
          </p>
        </div>
      </header>

      <ContactSection />

      <section className="ns-well ns-ct" aria-labelledby="ns-ct-title">
        <div className="ns-wrap ns-ct__grid">
          {/* Inquiry form */}
          <div className="ns-ct__form">
            <p className="ns-eyebrow">
              <i className="ns-slashes" aria-hidden="true" />
              Direct customer inquiry
            </p>
            <h2 className="ns-h2" id="ns-ct-title">
              Send us a <em>message</em>
            </h2>
            <i className="ns-drl" aria-hidden="true" />
            <p className="ns-ct__lead">
              Fill in the details below. The button opens WhatsApp with your message ready to send.
            </p>

            {submitted ? (
              <div className="ns-card ns-done" role="status">
                <span className="ns-halo ns-halo--ok" aria-hidden="true">
                  <CheckCircle2 className="ns-i" />
                </span>
                <b className="ns-done__id">Inquiry sent</b>
                <p className="ns-done__txt">
                  Thank you, {name}! Your inquiry has been routed to our WhatsApp desk ({BUSINESS_CONFIG.whatsapp}). We
                  will review your vehicle details and get back to you shortly.
                </p>
                <button type="button" onClick={() => setSubmitted(false)} className="ns-btn ns-btn--ghost">
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="ns-form">
                <div className="ns-form__two">
                  <div className="ns-field">
                    <label htmlFor="ns-ct-name">
                      Your Full Name <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="ns-ct-name"
                      type="text"
                      required
                      autoComplete="name"
                      placeholder="e.g. Usman Ali"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="ns-input"
                    />
                  </div>

                  <div className="ns-field">
                    <label htmlFor="ns-ct-phone">
                      Phone / WhatsApp Number <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="ns-ct-phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      placeholder="e.g. 0300 1234567"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="ns-input"
                    />
                  </div>
                </div>

                <div className="ns-form__two">
                  <div className="ns-field">
                    <label htmlFor="ns-ct-car">Car Make &amp; Model (Optional)</label>
                    <input
                      id="ns-ct-car"
                      type="text"
                      placeholder="e.g. Corolla 2021, Civic X, Alto"
                      value={vehicle}
                      onChange={(e) => setVehicle(e.target.value)}
                      className="ns-input"
                    />
                  </div>

                  <div className="ns-field">
                    <label htmlFor="ns-ct-service">Accessory / Service</label>
                    <select
                      id="ns-ct-service"
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                      className="ns-select"
                    >
                      {SERVICES.map((s) => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="ns-field">
                  <label htmlFor="ns-ct-msg">Your Message / Specific Requirements</label>
                  <textarea
                    id="ns-ct-msg"
                    rows={4}
                    placeholder="Tell us what you are looking for (e.g. best LED bulb for high throw on highway, color preference for seat covers, workshop fitting appointment)..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="ns-textarea"
                  />
                </div>

                <div>
                  <button type="submit" className="ns-btn ns-btn--wa">
                    <WhatsAppIcon className="ns-i ns-i--f" />
                    Send inquiry via WhatsApp
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Direct contact lines */}
          <aside className="ns-card ns-ct__lines" aria-label="Direct contact lines">
            <h3 className="ns-grp-hd">Direct lines</h3>
            <ul>
              <li>
                <Phone className="ns-i" aria-hidden="true" />
                <div>
                  <span className="ns-label">Call store directly</span>
                  <a href={`tel:${BUSINESS_CONFIG.phoneRaw}`}>{BUSINESS_CONFIG.phone}</a>
                </div>
              </li>
              <li>
                <WhatsAppIcon className="ns-i ns-i--f" />
                <div>
                  <span className="ns-label">WhatsApp orders &amp; fitting</span>
                  <a href={`https://wa.me/${BUSINESS_CONFIG.whatsappRaw}`} target="_blank" rel="noopener noreferrer">
                    {BUSINESS_CONFIG.whatsapp}
                  </a>
                </div>
              </li>
              <li>
                <MapPin className="ns-i" aria-hidden="true" />
                <div>
                  <span className="ns-label">Store location</span>
                  <span>{BUSINESS_CONFIG.address.full}</span>
                </div>
              </li>
              <li>
                <Share2 className="ns-i" aria-hidden="true" />
                <div>
                  <span className="ns-label">Follow us</span>
                  <SocialLinks />
                </div>
              </li>
            </ul>
          </aside>
        </div>
      </section>
    </div>
  );
}
