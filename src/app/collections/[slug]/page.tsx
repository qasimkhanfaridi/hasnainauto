import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { pageMeta } from "@/config/seo";
import { BUSINESS_CONFIG } from "@/config/business";
import {
  COLLECTION_PAGES,
  getCollectionPage,
  plainText,
  rs,
  textParts,
  type CollectionPage,
  type CollectionTable,
} from "@/data/collections-seo";
import { COVER_COLORS, POSHISH_CAR_SIZES, SEAT_COVER_QUALITIES } from "@/data/products";
import { WhatsAppIcon } from "@/components/ui/icons";
import { CollectionGrid } from "../CollectionGrid";

/**
 * Static collection pages, /collections/<slug>/ (SEO audit 8 Dec 2026, HA-01 / HA-02 part 2).
 * Before this, every category was /shop/?category=<id>: the same HTML as /shop/ with a
 * canonical to /shop/, so Google had no category page to rank. Each page here is
 * pre-rendered with its own H1, title, canonical, intro, product grid, FAQs and JSON-LD.
 * The copy lives in src/data/collections-seo.ts; the URLs and the 308s from the old
 * ?category= links in src/app/collections/collection-urls.ts and src/middleware.ts.
 */

type Props = { params: { slug: string } };

// Only the collections that have live products exist; any other slug is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return COLLECTION_PAGES.map((page) => ({ slug: page.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const page = getCollectionPage(params.slug);
  if (!page) return {};
  return pageMeta({
    title: page.title,
    // The title already ends in the brand; do not let the layout template add it again.
    absoluteTitle: page.title,
    description: page.description,
    path: page.path,
    image: page.image,
  });
}

/**
 * The last word of a heading goes in the red <em>; closing punctuation stays outside it.
 * "Car LED Headlights" -> ["Car LED ", "Headlights", ""],
 * "Airpress for Car (Door Visors)" -> ["Airpress for Car (Door ", "Visors", ")"].
 */
function splitLast(title: string): [string, string, string] {
  const text = title.trim();
  const tail = /[)\]}.,:;!?]+$/.exec(text)?.[0] ?? "";
  const core = text.slice(0, text.length - tail.length);
  const i = core.lastIndexOf(" ");
  return i < 0 ? ["", core, tail] : [core.slice(0, i + 1), core.slice(i + 1), tail];
}

/** Heading text with its last word in the red <em> (see splitLast). */
const AccentLast: React.FC<{ text: string }> = ({ text }) => {
  const [head, last, tail] = splitLast(text);
  return (
    <>
      {head}
      <em>{last}</em>
      {tail}
    </>
  );
};

/** Body or FAQ text, with its "[text](/path/)" links (src/data/collections-seo.ts) rendered as links. */
const RichText: React.FC<{ text: string }> = ({ text }) => (
  <>
    {textParts(text).map((part, i) =>
      typeof part === "string" ? (
        <React.Fragment key={i}>{part}</React.Fragment>
      ) : (
        <Link key={i} href={part.href} className="font-semibold text-ink underline underline-offset-[3px] hover:text-price">
          {part.text}
        </Link>
      )
    )}
  </>
);

/** JSON for a <script type="application/ld+json">, with "<" escaped so text can never close the tag. */
const jsonLd = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });

const SITE = BUSINESS_CONFIG.meta.siteUrl;

function structuredData(page: CollectionPage) {
  const url = `${SITE}${page.path}`;
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: page.name, item: url },
    ],
  };
  const collection = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#webpage`,
    url,
    name: page.h1,
    description: page.description,
    inLanguage: "en-PK",
    isPartOf: { "@id": `${SITE}/#website` },
    mainEntity: {
      "@type": "ItemList",
      name: page.name,
      numberOfItems: page.products.length,
      itemListElement: page.products.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${SITE}/product/${p.slug}/`,
        name: p.name,
      })),
    },
  };
  // Only the questions shown on the page (the FAQ section below renders the same list).
  const faq =
    page.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: page.faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            // The visible answer, without the link markup.
            acceptedAnswer: { "@type": "Answer", text: plainText(f.a) },
          })),
        }
      : null;
  return [breadcrumb, collection, faq].filter(Boolean);
}

const SectionHead: React.FC<{ id: string; eyebrow: string; title: string }> = ({ id, eyebrow, title }) => (
  <header className="ns-sec-hd">
    <div>
      <p className="ns-eyebrow">
        <i className="ns-slashes" aria-hidden="true" />
        {eyebrow}
      </p>
      <h2 className="ns-h2" id={id}>
        <AccentLast text={title} />
      </h2>
      <i className="ns-drl" aria-hidden="true" />
    </div>
  </header>
);

/** Poshish price list: every live grade x hatchback / sedan, SUV and 4x4 on WhatsApp (SEAT_COVER_QUALITIES). */
function PoshishPriceTable({ page }: { page: CollectionPage }) {
  const grades = SEAT_COVER_QUALITIES.filter((q) => page.products.some((p) => p.slug === q.productSlug));
  if (grades.length === 0) return null;
  const sizes = Object.fromEntries(POSHISH_CAR_SIZES.map((s) => [s.id, s]));
  const plain = COVER_COLORS.filter((c) => c.surcharge === 0).map((c) => c.color);
  const extra = COVER_COLORS.filter((c) => c.surcharge > 0);
  const askUrl = `https://wa.me/${BUSINESS_CONFIG.whatsappRaw}?text=${encodeURIComponent(
    "Assalam-o-Alaikum Hasnain Auto, I want a poshish price for my car (model and year): "
  )}`;
  const th = "px-3.5 py-3 font-display text-xs font-semibold uppercase tracking-[.16em] text-ink-3";
  const td = "px-3.5 py-3 text-[15px] font-medium text-ink";

  return (
    <div className="mt-6 grid gap-4">
      {/* The sideways scroller sits outside .ns-table on purpose: .ns-table's overflow:hidden
          (showroom.css, loaded after the Tailwind utilities) would win over overflow-x-auto on
          the same element and cut the sedan column off on phones. */}
      <div className="overflow-x-auto" role="region" aria-label="Poshish price table" tabIndex={0}>
        <div className="ns-table min-w-[460px]">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">Car poshish price per set, by grade and car size</caption>
            <thead>
              <tr>
                <th scope="col" className={th}>Grade</th>
                <th scope="col" className={th}>Design</th>
                <th scope="col" className={th}>{sizes.hatchback?.label ?? "Hatchback"}</th>
                <th scope="col" className={th}>{sizes.sedan?.label ?? "Sedan"}</th>
              </tr>
            </thead>
            <tbody>
              {grades.map((q) => (
                <tr key={q.id} className="border-t border-line">
                  <th scope="row" className={td}>
                    <Link className="ns-textlink" href={`/product/${q.productSlug}`}>
                      {q.label}
                    </Link>
                  </th>
                  <td className={td}>{q.description}</td>
                  <td className={`${td} ns-num whitespace-nowrap`}>{rs(q.hatchbackPrice)}</td>
                  <td className={`${td} ns-num whitespace-nowrap`}>{rs(q.sedanPrice)}</td>
                </tr>
              ))}
              <tr className="border-t border-line">
                <th scope="row" className={td}>
                  {sizes.suv?.label ?? "SUV / 4x4"}
                </th>
                <td className={td} colSpan={3}>
                  Quoted on WhatsApp
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      {plain.length > 0 && (
        <p className="ns-desc">
          Colours: {plain.join(", ")} at the listed price
          {extra.length > 0 && <>; {extra.map((c) => `${c.color} +${rs(c.surcharge)}`).join(", ")}</>}.
        </p>
      )}
      <div>
        <a className="ns-btn ns-btn--wa" href={askUrl} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon className="ns-i ns-i--f" />
          WhatsApp your car
        </a>
      </div>
    </div>
  );
}

/**
 * A page's own table (CollectionPage.table): the LIU HJG models, the budget kits. A cell is text
 * or a link; a full URL (the WhatsApp "ask the price" links) opens in a new tab.
 */
function InfoTable({ table }: { table: CollectionTable }) {
  const th = "px-3.5 py-3 font-display text-xs font-semibold uppercase tracking-[.16em] text-ink-3";
  const td = "px-3.5 py-3 text-[15px] font-medium text-ink";
  const cell = (c: CollectionTable["rows"][number][number]) =>
    typeof c === "string" ? (
      c
    ) : c.href.startsWith("/") ? (
      <Link className="ns-textlink" href={c.href} aria-label={c.label}>
        {c.text}
      </Link>
    ) : (
      <a className="ns-textlink" href={c.href} target="_blank" rel="noopener noreferrer" aria-label={c.label}>
        {c.text}
      </a>
    );

  return (
    <div className="mt-6 grid gap-3">
      <h3 className="font-display text-base font-bold text-ink" id="collTable">
        {table.title}
      </h3>
      {/* The sideways scroller sits outside .ns-table, as in the poshish price table above. */}
      <div className="overflow-x-auto" role="region" aria-labelledby="collTable" tabIndex={0}>
        <div className="ns-table min-w-[520px]">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">{table.caption}</caption>
            <thead>
              <tr>
                {table.columns.map((name) => (
                  <th key={name} scope="col" className={th}>
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, r) => (
                <tr key={r} className="border-t border-line">
                  {row.map((c, i) =>
                    i === 0 ? (
                      <th key={i} scope="row" className={td}>
                        {cell(c)}
                      </th>
                    ) : (
                      <td key={i} className={typeof c === "string" && c.startsWith("Rs ") ? `${td} ns-num whitespace-nowrap` : td}>
                        {cell(c)}
                      </td>
                    )
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function CollectionPageView({ params }: Props) {
  const page = getCollectionPage(params.slug);
  if (!page) notFound();

  // A page that lists more than its product cards says so under the H1 (LIU HJG: all models).
  const count = page.headMeta?.count ?? page.products.length;
  const countNoun = page.headMeta?.noun ?? (count === 1 ? "product" : "products");
  const metaTail = page.headMeta?.tail ?? page.priceRange;
  const isPoshish = page.slug === "car-poshish-seat-covers";

  return (
    <div className="ns-page">
      {structuredData(page).map((data, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={jsonLd(data)} />
      ))}

      <header className="ns-pagehd">
        <div className="ns-wrap">
          <nav aria-label="Breadcrumb">
            <ol className="ns-crumbs">
              <li><Link href="/">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><span aria-current="page">{page.name}</span></li>
            </ol>
          </nav>
          <h1 className="ns-h1">
            <AccentLast text={page.h1} />
          </h1>
          <i className="ns-drl" aria-hidden="true" />
          <p className="ns-pagehd__meta">
            <b>{count}</b> {countNoun} · {metaTail}
          </p>
          <p className="ns-pagehd__lead">{page.lead}</p>
        </div>
      </header>

      <section className="ns-well" aria-label={`${page.name}: products`}>
        <div className="ns-wrap">
          <CollectionGrid slugs={page.products.map((p) => p.slug)} />
        </div>
      </section>

      <section className="ns-well ns-well--collinfo" aria-labelledby="collAbout">
        <div className="ns-wrap">
          <SectionHead id="collAbout" eyebrow={`${page.name} · ${metaTail}`} title={page.aboutTitle} />
          <div className="ns-desc">
            {page.body.map((text, i) => (
              <p key={i}>
                <RichText text={text} />
              </p>
            ))}
          </div>
          {isPoshish && <PoshishPriceTable page={page} />}
          {page.table && <InfoTable table={page.table} />}
        </div>
      </section>

      {page.faqs.length > 0 && (
        <section className="ns-well ns-well--faq" aria-labelledby="collFaq">
          <div className="ns-wrap">
            <SectionHead id="collFaq" eyebrow={`${page.faqs.length} questions`} title="Common questions" />
            <div className="ns-desc ns-desc--center">
              {page.faqs.map((f) => (
                <React.Fragment key={f.q}>
                  <h3>{f.q}</h3>
                  <p>
                    <RichText text={f.a} />
                  </p>
                </React.Fragment>
              ))}
            </div>
          </div>
        </section>
      )}

    </div>
  );
}
