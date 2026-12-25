"use client";

import { useEffect } from "react";
import { OPENING_DONE_CLASS, OPENING_PLAY_MS, OPENING_SEEN_KEY } from "@/utils/opening";

// true between leaving the home page and the check that follows (see the cleanup below).
let leftHome = false;

/**
 * Home page only, draws nothing. Marks the opening animation as played, so it does not
 * play again when the visitor comes back to the home page by a link inside the site
 * (React draws the overlay again then, and inline scripts do not run). The whole rule
 * is written in src/utils/opening.ts.
 */
export function OpeningOnce() {
  useEffect(() => {
    leftHome = false;
    const root = document.documentElement;
    const done = () => root.classList.add(OPENING_DONE_CLASS);

    // The inline script stores this on a full load; this covers a first home view that
    // was reached by a link from another page of the site.
    try {
      window.sessionStorage.setItem(OPENING_SEEN_KEY, "1");
    } catch {
      // Storage blocked: the animation may play again on the next full load. Nothing else breaks.
    }

    if (root.classList.contains(OPENING_DONE_CLASS)) return;

    // The play is over: remove the overlay for the rest of this page's life.
    const timer = window.setTimeout(done, OPENING_PLAY_MS);
    return () => {
      window.clearTimeout(timer);
      // The visitor left the home page before the end: it counts as played. The zero
      // timeout lets React's development double run (mount, unmount, mount) pass without
      // cutting the first play short.
      leftHome = true;
      window.setTimeout(() => {
        if (leftHome) done();
      }, 0);
    };
  }, []);

  return null;
}
