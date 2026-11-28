import type { Metadata } from "next";
import { pageMeta } from "@/config/seo";

export const metadata: Metadata = pageMeta({
  title: "Shop Car Accessories, Top Covers, Mats & LEDs",
  description:
    "Shop waterproof car top covers, OEM & TXR airpress, velvet dashboard mats, 5D/TP floor mats & Rego/Mother LED headlights at Hasnain Auto Decoration. COD Pakistan.",
  path: "/shop/",
});

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return children;
}
