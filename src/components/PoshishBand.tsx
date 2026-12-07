import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { collectionProducts } from "@/data/products";
import { categoryHref } from "@/config/navigation";
import { createConsultationWhatsAppUrl } from "@/utils/whatsapp";
import { WhatsAppIcon } from "@/components/ui/icons";

/**
 * CUSTOM POSHISH band (Night Showroom feature band, 2026-12-07). The tier
 * count and the "from" price are read from the live seat-covers collection,
 * never typed in. The warranty line shows only when every tier carries the
 * same warranty in the product data (owner approved the 5-year poshish
 * warranty, 2026-12-07).
 */
const POSHISH = collectionProducts("seat-covers");
const TIERS = POSHISH.length;
const WARRANTY =
  TIERS && POSHISH.every((p) => p.warranty && p.warranty === POSHISH[0].warranty) ? POSHISH[0].warranty : null;
const FROM = TIERS ? Math.min(...POSHISH.map((p) => p.salePrice || p.price)) : 0;

export const PoshishBand: React.FC = () => {
  if (TIERS === 0) return null;
  const from = `Rs ${FROM.toLocaleString("en-PK")}`;
  const tiers = `${TIERS} tier${TIERS === 1 ? "" : "s"}`;
  const waUrl = createConsultationWhatsAppUrl(
    "Assalam-o-Alaikum Hasnain Auto, I want custom poshish for my car. Car make, model and year: "
  );

  return (
    <section className="ns-posh" aria-labelledby="poshTitle">
      <div className="ns-wrap ns-posh__grid">
        <div className="ns-posh__media">
          <div className="ns-posh__main">
            <Image
              src="/images/poshish/ai_st8-red-black-swift.jpg"
              alt="Red and black diamond-stitched custom poshish fitted in a Suzuki Swift"
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
            />
          </div>
          <div className="ns-posh__detail">
            <Image
              src="/images/poshish/ai_stitching-closeup-detail.jpg"
              alt="Close-up of the hand stitching"
              fill
              sizes="(min-width: 768px) 18vw, 36vw"
            />
          </div>
        </div>
        <div>
          <p className="ns-eyebrow">
            <i className="ns-slashes" aria-hidden="true" />
            Custom Poshish Workshop
          </p>
          <h2 className="ns-h2" id="poshTitle">
            Hand-stitched. <em>Custom-fitted for any car.</em>
          </h2>
          <i className="ns-drl" aria-hidden="true" />
          <p className="ns-posh__text">
            Custom poshish from our own workshop: hand-stitched and custom-fitted for any car. Choose from {tiers},
            starting from {from}.{WARRANTY ? ` Every tier carries a ${WARRANTY.toLowerCase()}.` : ""}
          </p>
          <ul className="ns-specs">
            <li>
              <b>{tiers}</b>
              <small>To choose from</small>
            </li>
            <li>
              <b>{from}</b>
              <small>Starting from</small>
            </li>
            <li>
              <b>Any Car</b>
              <small>Custom-fitted</small>
            </li>
          </ul>
          <div className="ns-posh__cta">
            <Link className="ns-btn ns-btn--primary ns-btn--tail" href={categoryHref("seat-covers")}>
              See the {tiers}
              <ArrowRight className="ns-i" aria-hidden="true" />
            </Link>
            <a className="ns-btn ns-btn--chrome" href={waUrl} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon className="ns-i ns-i--f" />
              WhatsApp your car
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
