/**
 * Small helpers for the cart drawer and the order modals (2026-12-07):
 * page scroll lock that survives a modal opened on top of the drawer,
 * `inert` on everything outside the open dialog, and a Tab focus trap.
 * Same behaviour as the phone menu drawer in Header.tsx.
 */

export const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

let lockCount = 0;

/** Locks page scrolling (html.ns-lock-all). Returns the release function. */
export function lockScroll(): () => void {
  lockCount += 1;
  document.documentElement.classList.add("ns-lock-all");
  let released = false;
  return () => {
    if (released) return;
    released = true;
    lockCount = Math.max(0, lockCount - 1);
    if (lockCount === 0) document.documentElement.classList.remove("ns-lock-all");
  };
}

/** Sets `inert` on every element outside `node` (up to <body>). Returns the undo function. */
export function inertOutside(node: Element | null): () => void {
  const inerted: Element[] = [];
  let current: Element | null = node;
  while (current && current !== document.body) {
    const parent: Element | null = current.parentElement;
    if (!parent) break;
    for (const sibling of Array.from(parent.children)) {
      if (sibling === current || sibling.hasAttribute("inert")) continue;
      if (sibling.tagName === "SCRIPT" || sibling.tagName === "STYLE") continue;
      sibling.setAttribute("inert", "");
      inerted.push(sibling);
    }
    current = parent;
  }
  return () => inerted.forEach((el) => el.removeAttribute("inert"));
}

/** Keeps Tab / Shift+Tab inside `container`. Call from an onKeyDown handler. */
export function trapTab(e: { key: string; shiftKey: boolean; preventDefault: () => void }, container: HTMLElement | null) {
  if (e.key !== "Tab" || !container) return;
  const items = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => el.offsetParent !== null || el === document.activeElement
  );
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

/** Rs with thousands separators, the same on every device. */
export const formatRs = (n: number) => n.toLocaleString("en-US");
