import type { Metadata } from "next";

// Cart and order pages are personal to the visitor, so they stay out of search results.
export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: true },
};

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
