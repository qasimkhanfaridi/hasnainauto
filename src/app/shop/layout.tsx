import type { Metadata } from "next";
import { pageMeta } from "@/config/seo";

export const metadata: Metadata = pageMeta({
  title: "Shop Car LED Lights & Accessories",
  description:
    "Shop LED headlights, fog lights and interior LED bulbs — Rego & Mother kits in H4, H11, 9005. See the price in Pakistan, filter by car, and order with Cash on Delivery.",
  path: "/shop/",
});

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return children;
}
