import type { Metadata } from "next";
import { pageMeta } from "@/config/seo";

export const metadata: Metadata = pageMeta({
  title: "Shop Car Poshish, Covers, Mats & LED Lights",
  description:
    "Shop car poshish, car top covers, LED headlights, headlight projector lenses, 5D/TPE floor mats, airpress and dashboard mats. COD across Pakistan.",
  path: "/shop/",
});

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return children;
}
