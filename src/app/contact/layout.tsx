import type { Metadata } from "next";
import { pageMeta } from "@/config/seo";
import { BUSINESS_CONFIG } from "@/config/business";

export const metadata: Metadata = pageMeta({
  title: "Contact & Visit Hasnain Auto Decoration Saddar",
  description:
    `Visit Hasnain Auto Decoration at ${BUSINESS_CONFIG.address.market}, ${BUSINESS_CONFIG.address.street}, Saddar, Rawalpindi or WhatsApp ${BUSINESS_CONFIG.whatsapp} for car covers, LED fitting, airpress & accessories.`,
  path: "/contact/",
});

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
