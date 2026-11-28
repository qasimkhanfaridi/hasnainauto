import type { Metadata } from "next";
import { pageMeta } from "@/config/seo";
import { BUSINESS_CONFIG } from "@/config/business";

export const metadata: Metadata = pageMeta({
  title: "Contact & Visit Our Saddar Showroom",
  description:
    `Visit Hasnain Auto at ${BUSINESS_CONFIG.address.market}, ${BUSINESS_CONFIG.address.street}, Saddar, Rawalpindi or WhatsApp ${BUSINESS_CONFIG.whatsapp} for LED headlight fitting and orders.`,
  path: "/contact/",
});

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
