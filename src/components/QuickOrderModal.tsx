"use client";

import React, { useEffect, useRef, useState } from "react";
import { X, Car } from "lucide-react";
import { createQuickOrderWhatsAppUrl } from "@/utils/whatsapp";
import { useVehicle } from "@/context/VehicleContext";
import { WhatsAppIcon } from "@/components/ui/icons";
import { inertOutside, lockScroll, trapTab } from "@/utils/dialog";

interface QuickOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * QUICK WHATSAPP INQUIRY modal (Night Showroom shell, 2026-12-07): dark frame,
 * bright well body. Same fields and the same WhatsApp message as before.
 */
export const QuickOrderModal: React.FC<QuickOrderModalProps> = ({ isOpen, onClose }) => {
  const { selectedVehicle } = useVehicle();

  const [carMake, setCarMake] = useState(selectedVehicle?.make || "");
  const [carModel, setCarModel] = useState(selectedVehicle?.model || "");
  const [carYear, setCarYear] = useState(selectedVehicle?.year ? String(selectedVehicle.year) : "");
  const [requirement, setRequirement] = useState("");
  const [message, setMessage] = useState("");

  const rootRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Dialog behaviour: scroll lock, rest of the page inert, focus in, Escape closes.
  useEffect(() => {
    if (!isOpen) return;
    const opener = document.activeElement as HTMLElement | null;
    const releaseScroll = lockScroll();
    const releaseInert = inertOutside(rootRef.current);
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      releaseScroll();
      releaseInert();
      if (opener && opener !== document.body && document.contains(opener)) opener.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requirement) return;

    const url = createQuickOrderWhatsAppUrl({
      name: "Customer",
      phone: "",
      carMake,
      carModel,
      carYear,
      requirement,
      message,
    });

    window.open(url, "_blank");
    onClose();
  };

  return (
    <div ref={rootRef} className="ns-mwrap">
      <div className="ns-mwrap__scrim ns-backdrop" aria-hidden="true" />
      <div
        ref={dialogRef}
        className="ns-modal ns-mdialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ns-qo-title"
        onKeyDown={(e) => trapTab(e, dialogRef.current)}
      >
        <div className="ns-sheet__hd">
          <h2 id="ns-qo-title">WhatsApp inquiry</h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="ns-icon-btn ns-sheet__x"
            aria-label="Close"
          >
            <X className="ns-i" aria-hidden="true" />
          </button>
        </div>

        <div className="ns-sheet__body ns-mdialog__body">
          <p className="ns-mdialog__lead">
            Tell us what you need for your vehicle. The button opens a chat with our Saddar showroom team on WhatsApp.
          </p>

          <form onSubmit={handleSubmit} className="ns-form">
            <div className="ns-field">
              <label htmlFor="ns-qo-req">
                What accessory or part do you need? <span aria-hidden="true">*</span>
              </label>
              <input
                id="ns-qo-req"
                type="text"
                required
                placeholder="e.g. LED Headlights, Car Top Cover, TXR Airpress, Floor Mats"
                value={requirement}
                onChange={(e) => setRequirement(e.target.value)}
                className="ns-input"
              />
            </div>

            {/* Car details */}
            <fieldset className="ns-card ns-mini">
              <legend className="ns-mini__legend">
                <Car className="ns-i" aria-hidden="true" />
                Your vehicle (optional)
              </legend>
              <div className="ns-form__three">
                <input
                  type="text"
                  aria-label="Make"
                  placeholder="Make (e.g. Toyota)"
                  value={carMake}
                  onChange={(e) => setCarMake(e.target.value)}
                  className="ns-input"
                />
                <input
                  type="text"
                  aria-label="Model"
                  placeholder="Model (e.g. Corolla)"
                  value={carModel}
                  onChange={(e) => setCarModel(e.target.value)}
                  className="ns-input"
                />
                <input
                  type="text"
                  aria-label="Year"
                  inputMode="numeric"
                  placeholder="Year (e.g. 2021)"
                  value={carYear}
                  onChange={(e) => setCarYear(e.target.value)}
                  className="ns-input"
                />
              </div>
            </fieldset>

            <div className="ns-field">
              <label htmlFor="ns-qo-msg">Additional details / questions (optional)</label>
              <textarea
                id="ns-qo-msg"
                rows={2}
                placeholder="e.g. Need fitting at your Saddar store, or shipping to Lahore..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="ns-textarea ns-textarea--sm"
              />
            </div>

            <button type="submit" className="ns-btn ns-btn--wa ns-btn--block ns-btn--lg">
              <WhatsAppIcon className="ns-i ns-i--f" />
              Chat on WhatsApp
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
