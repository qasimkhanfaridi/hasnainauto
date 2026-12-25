/**
 * Home page opening animation: once per browser session (owner, 25 Dec 2026).
 *
 * Shared by the inline scripts in src/app/layout.tsx and src/app/page.tsx and by
 * src/components/OpeningOnce.tsx.
 * A plain module on purpose: the home page is a server component and cannot read values
 * exported from a "use client" file.
 *
 * How it works
 * - The overlay (.ns-opening) is hidden by CSS under html.ns-opened (src/app/showroom.css).
 * - First home view of a session: nothing is stored yet, so the overlay plays (about 1.5s).
 * - A later full load of ANY page: the script in <head> (layout.tsx) finds the mark in
 *   sessionStorage and puts ns-opened on <html> before anything is painted. So the overlay
 *   never shows on a reloaded home page, and also not when the visitor reloads another page
 *   (or comes back from WhatsApp to a reloaded tab) and then goes Home by a link.
 * - Coming back to the home page by a link inside the site: React draws the overlay again
 *   but does not run inline scripts, so OpeningOnce has already put ns-opened on <html>.
 * - If sessionStorage is blocked, nothing breaks: the short animation simply plays.
 */

/** sessionStorage key: set once the home page has been opened in this browser session. */
export const OPENING_SEEN_KEY = "ha_opening_seen";

/** Class on <html> that removes the overlay. */
export const OPENING_DONE_CLASS = "ns-opened";

/**
 * How long one play takes, in milliseconds, with a small margin. The real clock is in
 * showroom.css: .ns-opening fades out after 1.15s for .35s (1.5s). Keep this a little above it.
 */
export const OPENING_PLAY_MS = 1700;

/** Runs before the overlay markup on a full page load. Never throws. */
export const OPENING_INLINE_SCRIPT = `(function(){try{var s=window.sessionStorage;if(s.getItem("${OPENING_SEEN_KEY}")){document.documentElement.classList.add("${OPENING_DONE_CLASS}")}else{s.setItem("${OPENING_SEEN_KEY}","1")}}catch(e){}})();`;

/**
 * Runs in <head> on every full page load (src/app/layout.tsx). It only READS the mark: when the
 * home page was already opened in this session, the overlay stays hidden for the whole life of
 * this document. Without it, a full load of another page followed by a link to the home page
 * played the animation a second time. Never throws.
 */
export const OPENING_SEEN_CHECK_SCRIPT = `(function(){try{if(window.sessionStorage.getItem("${OPENING_SEEN_KEY}")){document.documentElement.classList.add("${OPENING_DONE_CLASS}")}}catch(e){}})();`;
