import type { Metadata } from "next";
import { pageMeta } from "@/config/seo";
import { BUSINESS_CONFIG } from "@/config/business";

/** "+923125127096" -> "0312-5127096" (same format as the footer). */
const PHONE_LOCAL = `0${BUSINESS_CONFIG.phoneRaw.slice(3, 6)}-${BUSINESS_CONFIG.phoneRaw.slice(6)}`;
const { line1, street, area, city } = BUSINESS_CONFIG.address;

export const metadata: Metadata = pageMeta({
  title: `Visit Our ${area}, ${city} Shop`,
  description: `Visit Hasnain Auto Decoration, ${line1}, ${street}, ${area}, ${city} for poshish and LED fitting. WhatsApp ${PHONE_LOCAL}.`,
  path: "/contact/",
});

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
