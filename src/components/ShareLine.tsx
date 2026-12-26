"use client";

import React, { useEffect, useRef, useState } from "react";

/*
 * "Share with a friend" (26 Dec 2026): one quiet line under the buy buttons of a product page.
 * The WhatsApp link opens the visitor's own WhatsApp with the product name, its price and the
 * page address, and the visitor picks the friend. It carries NO phone number: it is not an
 * order to the shop (the green WhatsApp button above is). "Copy link" copies the page address.
 * The result of a copy shows in the button's own words for 2 seconds (a separate "Link copied"
 * text wrapped to a new line on phones and moved the page), and is read out from a hidden line.
 */
const COPY_WORDS = { idle: "Copy link", copied: "Link copied", failed: "Could not copy" } as const;

export const ShareLine: React.FC<{
  /** "<product name>, Rs <price>" */
  text: string;
  /** The page's full address. */
  url: string;
}> = ({ text, url }) => {
  const [copyState, setCopyState] = useState<keyof typeof COPY_WORDS>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);

  const copyLink = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(url);
      ok = true;
    } catch {
      // No clipboard access (old browser, or the page is not on https): copy from a hidden field.
      const field = document.createElement("textarea");
      field.value = url;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      try {
        ok = document.execCommand("copy");
      } catch {}
      document.body.removeChild(field);
    }
    setCopyState(ok ? "copied" : "failed");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopyState("idle"), 2000);
  };

  // The spaces are real text, so a plain-text reader does not get the words glued together.
  return (
    <p className="ns-share">
      {"Share with a friend: "}
      <a
        className="ns-textlink"
        href={`https://wa.me/?text=${encodeURIComponent(`${text}: ${url}`)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share this product on WhatsApp"
      >
        WhatsApp
      </a>{" "}
      <button type="button" className="ns-textlink ns-share__copy" onClick={copyLink}>
        {COPY_WORDS[copyState]}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {copyState === "idle" ? "" : COPY_WORDS[copyState]}
      </span>
    </p>
  );
};
