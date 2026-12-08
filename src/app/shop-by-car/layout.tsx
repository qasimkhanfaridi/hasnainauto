import type { Metadata } from "next";
import { pageMeta } from "@/config/seo";

export const metadata: Metadata = pageMeta({
  title: "Shop by Car: Accessories & LEDs by Model",
  description:
    "Pick your Toyota, Honda, Suzuki, Kia, Hyundai, Changan or Haval to see the LED headlights, top covers, airpress, floor mats and dashboard mats that fit it.",
  path: "/shop-by-car/",
});

export default function ShopByCarLayout({ children }: { children: React.ReactNode }) {
  return children;
}
