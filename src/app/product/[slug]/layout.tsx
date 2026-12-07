import type { Metadata } from "next";
import { PRODUCTS_DATA, SEAT_COVER_QUALITIES } from "@/data/products";
import { pageMeta } from "@/config/seo";

type ProductLayoutProps = {
  children: React.ReactNode;
  params: { slug: string };
};

// Pre-render every product page at build time (needed for the static export).
export function generateStaticParams() {
  return PRODUCTS_DATA.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const product = PRODUCTS_DATA.find((p) => p.slug === params.slug);

  if (!product) {
    return { title: "Product Not Found" };
  }

  // Poshish has two prices per set (hatchback / sedan); show both, as on the page.
  const posh = product.isSeatCover ? SEAT_COVER_QUALITIES.find((q) => q.productSlug === product.slug) : undefined;
  const price = posh
    ? `Rs. ${posh.hatchbackPrice.toLocaleString("en-PK")} hatchback, Rs. ${posh.sedanPrice.toLocaleString("en-PK")} sedan`
    : product.price
      ? `Rs. ${product.price.toLocaleString("en-PK")}`
      : "";
  const short = (product.shortDescription || product.description).replace(/\s+/g, " ").trim();
  const description = [
    short.length > 90 ? `${short.slice(0, 87).trimEnd()}...` : short,
    price ? `Price in Pakistan: ${price}.` : "",
    "Cash on Delivery nationwide or fitting in Saddar, Rawalpindi.",
  ]
    .filter(Boolean)
    .join(" ");

  const meta = pageMeta({
    title: `${product.name} Price in Pakistan`,
    description,
    path: `/product/${params.slug}/`,
    image: product.images[0] ? { url: product.images[0], alt: product.name } : undefined,
  });

  return {
    ...meta,
    keywords: [
      product.name,
      `${product.name} price in Pakistan`,
      `${product.name} Rawalpindi`,
      product.brand || "Hasnain Auto Decoration",
      product.subcategory || product.category.replace(/-/g, " "),
      "Hasnain Auto Decoration",
      "Saddar Rawalpindi",
      "Cash on Delivery Pakistan",
    ],
  };
}

export default function ProductLayout({ children }: ProductLayoutProps) {
  return children;
}
