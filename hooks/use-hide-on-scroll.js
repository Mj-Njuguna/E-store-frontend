"use client";

import { useEffect } from "react";

/** Scroll this far down in one go before the navbar hides; any clear scroll up brings it back. */
const DOWN = 12;
const UP = 6;

/**
 * Nike-style navbar: hides while the shopper scrolls down, returns as soon as
 * they scroll up, and always shows near the top of the page. It never hides
 * while focus or an open panel is inside the header (search, Brand menu).
 *
 * State goes on <html data-nav="hidden"> so the header and every sticky
 * element (they sit at `top: var(--nav-offset)`) move together in CSS.
 */
export default function useHideOnScroll(headerRef) {
  useEffect(() => {
    const root = document.documentElement;
    let lastY = window.scrollY;
    let frame = 0;

    const set = (hidden) => {
      if (hidden) root.dataset.nav = "hidden";
      else delete root.dataset.nav;
    };

    const busy = () => {
      const header = headerRef.current;
      if (!header) return false;
      return header.contains(document.activeElement) || header.querySelector('[aria-expanded="true"]') !== null;
    };

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const delta = y - lastY;
      const height = headerRef.current?.offsetHeight ?? 65;

      if (y <= height || busy()) {
        set(false);
        lastY = y;
      } else if (delta > DOWN) {
        set(true);
        lastY = y;
      } else if (delta < -UP) {
        set(false);
        lastY = y;
      }
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    // Tabbing into the header brings it back.
    const onFocusIn = (e) => headerRef.current?.contains(e.target) && set(false);

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("focusin", onFocusIn);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("focusin", onFocusIn);
      cancelAnimationFrame(frame);
      set(false);
    };
  }, [headerRef]);
}
