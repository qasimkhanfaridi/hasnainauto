"use client";

import { useEffect } from "react";

/**
 * Scroll-reveal for the whole site (2026-12-06).
 *
 * Mark an element with `data-reveal` to fade/rise it in when it scrolls
 * into view, `data-reveal-stagger` to reveal its direct children one
 * after another, or `data-reveal-each` (long grids) so every child
 * reveals on its own as it scrolls in. Content is server-rendered visible; the hidden starting
 * state only applies once this component adds `reveal-ready` to <html>,
 * and anything already on screen at that moment is shown at once, so
 * there is no flash and nothing is hidden without JavaScript.
 *
 * Mounted once (in Providers) for the life of the app. A MutationObserver
 * picks up elements that appear later (client navigation, lazy lists).
 * Users with "reduce motion" switched on get no animation at all.
 */
const SELECTOR = "[data-reveal],[data-reveal-stagger]";
const EACH_SELECTOR = "[data-reveal-each]";
const MAX_STAGGER = 10; // cap so long grids don't wait seconds
const STAGGER_MS = 60;

export function ScrollReveal() {
  useEffect(() => {
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      return;
    }

    // After the reveal finishes, drop the reveal transition so the
    // element's own hover/tap transitions work with no delay.
    const finish = (el: HTMLElement, wait: number) => {
      window.setTimeout(() => el.classList.add("reveal-done"), wait);
    };

    const reveal = (el: HTMLElement, animate: boolean) => {
      el.classList.add("is-revealed");
      const count = el.hasAttribute("data-reveal-stagger")
        ? Math.min(el.children.length, MAX_STAGGER)
        : 0;
      finish(el, animate ? 700 + count * STAGGER_MS : 0);
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          io.unobserve(entry.target);
          reveal(entry.target as HTMLElement, true);
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 }
    );

    // Tracked per effect run (not on the element), so a remount — React
    // StrictMode in dev, Fast Refresh — observes everything again instead
    // of skipping elements the previous, now-disconnected run had bound.
    const seen = new WeakSet<Element>();

    const bind = (el: HTMLElement) => {
      if (seen.has(el) || el.classList.contains("is-revealed")) return;
      seen.add(el);
      if (el.hasAttribute("data-reveal-stagger")) {
        Array.from(el.children).forEach((child, i) =>
          (child as HTMLElement).style.setProperty(
            "--reveal-i",
            String(Math.min(i, MAX_STAGGER))
          )
        );
      }
      const r = el.getBoundingClientRect();
      const onScreen = r.top < window.innerHeight && r.bottom > 0;
      // Before reveal-ready is set, on-screen content is shown as-is.
      if (onScreen && !document.documentElement.classList.contains("reveal-ready")) {
        reveal(el, false);
      } else {
        io.observe(el);
      }
    };

    const scan = () => {
      document.querySelectorAll<HTMLElement>(EACH_SELECTOR).forEach((grid) =>
        Array.from(grid.children).forEach((child, i) => {
          const el = child as HTMLElement;
          if (el.hasAttribute("data-reveal")) return;
          el.setAttribute("data-reveal", "");
          el.style.setProperty("--reveal-i", String(i % 3));
        })
      );
      document.querySelectorAll<HTMLElement>(SELECTOR).forEach(bind);
    };

    scan();
    document.documentElement.classList.add("reveal-ready");

    let queued = false;
    const mo = new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        scan();
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      // Never leave content hidden once nothing is watching it.
      document.documentElement.classList.remove("reveal-ready");
    };
  }, []);

  return null;
}
