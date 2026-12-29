import type { Metadata } from "next";
import { pageMeta } from "@/config/seo";
import { BulbSizeGuide } from "./BulbSizeGuide";

export const metadata: Metadata = pageMeta({
  title: "Car Headlight Bulb Sizes & Accessories by Car",
  description:
    "Headlight and fog bulb sizes (H4, H11, 9005, 9006) for Suzuki, Toyota, Honda, Kia and Hyundai cars, and the LED kits, mats and covers that fit yours.",
  path: "/shop-by-car/",
});

export default function ShopByCarLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <BulbSizeGuide />
    </>
  );
}
