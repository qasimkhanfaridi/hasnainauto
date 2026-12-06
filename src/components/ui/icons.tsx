import React from "react";

export { WhatsAppIcon, WHATSAPP_PATH } from "./WhatsAppIcon";

/**
 * Icons the design system needs that lucide-react does not have.
 * Everything else comes from lucide-react with className="ns-i"
 * (20px, stroke 2, currentColor; see src/app/showroom.css).
 */

/** Headlight with three beams: the "find LEDs for my car" icon. */
export const BeamIcon: React.FC<{ className?: string }> = ({ className = "ns-i" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path d="M10 5a7 7 0 0 0 0 14c1.500 0 2-3 2-7s-.5-7-2-7z" />
    <path d="M15 7l6-1.500M15 12h6M15 17l6 1.500" />
  </svg>
);

/** Three red speed slashes that open every eyebrow and group heading. */
export const Slashes: React.FC = () => <i className="ns-slashes" aria-hidden="true" />;

/** The light bar under a heading (white on dark, red inside a well). */
export const Drl: React.FC = () => <i className="ns-drl" aria-hidden="true" />;
