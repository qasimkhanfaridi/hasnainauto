import React from "react";
import { BUSINESS_CONFIG } from "@/config/business";

/*
 * "Follow us" (26 Dec 2026): the shop's own social accounts, each as a small icon and its
 * name. Shown in the footer and on the contact page; not in the header and not in the
 * floating buttons. The addresses come from src/config/business.ts (social), the same ones
 * the structured data lists in sameAs. lucide-react has no brand icons, so the four are
 * drawn here in the same line style (className ns-i; see src/app/showroom.css, .ns-social).
 */

const { social, shortName } = BUSINESS_CONFIG;

const ACCOUNTS: { name: string; href: string; icon: React.ReactNode }[] = [
  {
    name: "Facebook",
    href: social.facebook,
    icon: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  },
  {
    name: "Instagram",
    href: social.instagram,
    icon: (
      <>
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <path d="M17.5 6.5h.01" />
      </>
    ),
  },
  {
    name: "TikTok",
    href: social.tiktok,
    icon: (
      <path d="M21 7.917v4.034a9.948 9.948 0 0 1-5-1.951v4.5a6.5 6.5 0 1 1-8-6.326v4.326a2.5 2.5 0 1 0 4 2v-11.5h4.083a6.005 6.005 0 0 0 4.917 4.917z" />
    ),
  },
  {
    name: "YouTube",
    href: social.youtube,
    icon: (
      <>
        <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
        <path d="M9.75 15.02l5.75-3.27-5.75-3.27v6.54z" />
      </>
    ),
  },
];

export const SocialLinks: React.FC = () => (
  <div className="ns-social">
    {ACCOUNTS.map((account) => (
      <a
        key={account.name}
        href={account.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${shortName} on ${account.name}`}
      >
        <svg viewBox="0 0 24 24" className="ns-i" aria-hidden="true">
          {account.icon}
        </svg>
        {account.name}
      </a>
    ))}
  </div>
);
