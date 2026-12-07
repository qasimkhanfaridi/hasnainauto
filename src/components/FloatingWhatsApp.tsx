"use client";

import React, { useEffect, useState } from "react";
import { BUSINESS_CONFIG } from "@/config/business";
import { WhatsAppIcon } from "@/components/ui/icons";

/**
 * Floating WhatsApp button only (Night Showroom .ns-fab: 56px, above the
 * bottom nav on phones, bottom-right on desktop).
 * The sample social-proof purchase pop-up was removed on 2026-11-30 because
 * it used fixed buyer names/cities that were not real orders. Do not restore
 * purchase pop-ups unless the entries come from real orders.
 */
export const FloatingWhatsApp: React.FC = () => {
  const [footerOrderVisible, setFooterOrderVisible] = useState(false);

  // Smart-hide (JS Auto rule): hide the floating button while the footer's
  // WhatsApp link (#footer-whatsapp-now) is on screen, so two WhatsApp
  // buttons never show at once.
  useEffect(() => {
    const target = document.getElementById("footer-whatsapp-now");
    if (!target) return;
    const observer = new IntersectionObserver(
      ([entry]) => setFooterOrderVisible(entry.isIntersecting),
      { threshold: 0.1 }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <a
      className={`ns-fab${footerOrderVisible ? " is-hidden" : ""}`}
      href={`https://wa.me/${BUSINESS_CONFIG.whatsappRaw}?text=${encodeURIComponent(
        "Assalam-o-Alaikum Hasnain Auto, mujhe LED headlights chahiye. Meri gari: ___ Socket maloom nahi / H4 / H11 / 9005"
      )}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Hasnain Auto on WhatsApp"
      aria-hidden={footerOrderVisible ? true : undefined}
      tabIndex={footerOrderVisible ? -1 : undefined}
    >
      <WhatsAppIcon className="ns-i ns-i--f" />
    </a>
  );
};
