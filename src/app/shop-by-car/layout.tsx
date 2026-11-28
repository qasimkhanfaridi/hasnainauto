import type { Metadata } from "next";
import { pageMeta } from "@/config/seo";

export const metadata: Metadata = pageMeta({
  title: "Car Accessories & LED Fitment by Make & Model",
  description:
    "Select your Toyota, Honda, Suzuki, Kia, Hyundai, Changan or Haval to find custom car top covers, airpress, dashboard mats, floor mats & LED headlight kits in Pakistan.",
  path: "/shop-by-car/",
});

export default function ShopByCarLayout({ children }: { children: React.ReactNode }) {
  return children;
}
