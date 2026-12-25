import React from "react";
import { BUSINESS_CONFIG } from "@/config/business";

/**
 * The SHOP's rating on Google, as one sentence with a link to the reviews on the shop's
 * own Google listing (owner, 25 Dec 2026). One component, so the words are the same on
 * the product pages (Reviews block) and in the "Walk in today" block (home and contact).
 *
 * - The numbers and the date they were read are in src/config/business.ts (reviews).
 *   Do not type them anywhere else.
 * - It is about the shop, not about a product: it always says "on Google" and names the shop.
 * - Text and a link only. Never put these numbers into structured data (JSON-LD).
 * - `as="span"` is for places that style their own spans (the .ns-info list).
 */
export function GoogleRating({ as: Tag = "p" }: { as?: "p" | "span" }) {
  const { reviews, shortName, googleMapsUrl } = BUSINESS_CONFIG;
  if (!reviews || reviews.reviewCount <= 0) return null;
  // One string, so the sentence is one piece of text in the page's HTML.
  const sentence = `${shortName} is rated ${reviews.rating.toFixed(1)} out of 5 on ${reviews.label}, from ${reviews.reviewCount} reviews. `;
  return (
    <Tag className="ns-grate">
      {sentence}
      <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer">
        {`Read the reviews on ${reviews.label}`}
      </a>
    </Tag>
  );
}
