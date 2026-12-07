"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Info, LayoutGrid, ShoppingCart } from "lucide-react";
import { useCart } from "@/context/CartContext";

/**
 * Phone / tablet bottom nav (Night Showroom, spec section 5): Home, All
 * Products, Cart (opens the cart drawer), About Us. The current item gets
 * aria-current, which showroom.css turns into a white label, red icon and
 * an LED bar on the top edge. Hidden from 1024px by .ns-bnav.
 */
export const MobileBottomNav: React.FC = () => {
  // trailingSlash is on, so the path is "/shop/": strip it so "/shop" matches.
  const pathname = (usePathname() || "/").replace(/(.)\/$/, "$1");
  const { cartCount, openCart } = useCart();
  const current = (href: string) => (pathname === href ? ("page" as const) : undefined);

  return (
    <nav className="ns-bnav" aria-label="Quick navigation">
      <Link href="/" aria-current={current("/")}>
        <Home className="ns-i" aria-hidden="true" />
        Home
      </Link>
      <Link href="/shop" aria-current={current("/shop")}>
        <LayoutGrid className="ns-i" aria-hidden="true" />
        All Products
      </Link>
      <button type="button" onClick={openCart} aria-label={`Cart, ${cartCount} item${cartCount === 1 ? "" : "s"}`}>
        <ShoppingCart className="ns-i" aria-hidden="true" />
        Cart
        {cartCount > 0 && (
          <span key={cartCount} className="ns-cart__n" aria-hidden="true">
            {cartCount}
          </span>
        )}
      </button>
      <Link href="/contact" aria-current={current("/contact")}>
        <Info className="ns-i" aria-hidden="true" />
        About Us
      </Link>
    </nav>
  );
};
