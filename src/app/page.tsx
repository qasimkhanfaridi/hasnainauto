import type { Metadata } from "next";
import React from "react";
import { HeroSection } from "@/components/HeroSection";
import { VehicleSocketFinderHero } from "@/components/VehicleSocketFinderHero";
import { CategoryShowcase } from "@/components/CategoryShowcase";
import { HomeProductsShowcase } from "@/components/HomeProductsShowcase";
import { ContactSection } from "@/components/ContactSection";
import { pageMeta } from "@/config/seo";

export const metadata: Metadata = pageMeta({
  title: "Car LED Headlights & Lights in Rawalpindi",
  absoluteTitle: "Car LED Headlights & Lights in Rawalpindi | Hasnain Auto",
  description:
    "LED lights for car headlights, fog and interior — Rego, Mother & copper H4, H11, 9005 kits. Cash on Delivery across Pakistan, 1-year warranty, fitting in Saddar Rawalpindi.",
  path: "/",
});

export default function HomePage() {
  return (
    <div className="w-full bg-white dark:bg-[#070b12] text-gray-900 dark:text-gray-100">
      <HeroSection />

      {/* SELECT YOUR VEHICLE fitment finder */}
      <VehicleSocketFinderHero />

      {/* TOP COLLECTIONS */}
      <CategoryShowcase />

      {/* BEST SELLERS */}
      <HomeProductsShowcase />

      {/* Walk in Today */}
      <ContactSection />
    </div>
  );
}
