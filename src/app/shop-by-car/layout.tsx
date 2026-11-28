import type { Metadata } from "next";
import { pageMeta } from "@/config/seo";

export const metadata: Metadata = pageMeta({
  title: "LED Headlights by Car Make & Model",
  description:
    "Select your Toyota, Honda, Suzuki, KIA or Hyundai to see the right LED headlight socket (H4, H11, 9005) and the plug-and-play kits that fit Pakistani models.",
  path: "/shop-by-car/",
});

export default function ShopByCarLayout({ children }: { children: React.ReactNode }) {
  return children;
}
