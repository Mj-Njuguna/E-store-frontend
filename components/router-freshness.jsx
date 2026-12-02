"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

/** On navigation: refresh when the page data in this tab is older than this. */
const NAVIGATION_MAX_AGE = 30_000;
/** On coming back to the tab (e.g. from the admin after a save): refresh when older than this. */
const VISIBLE_MAX_AGE = 10_000;

/**
 * Pages are cached (ISR), and Next 15.2 tells the browser's router to keep cached pages for
 * the whole visit, so a shopper clicking between pages would never see admin edits, new
 * stock or sold pairs until a full reload. router.refresh() fetches the current page again
 * and clears that browser cache, so this refreshes:
 * - when the tab becomes visible again and its data is over 10 s old, and
 * - after a navigation when the data is over 30 s old (about the old timed refresh).
 * The server copy is already fresh: the backend's refresh hook clears it on every save.
 */
export default function RouterFreshness() {
  const router = useRouter();
  const pathname = usePathname();
  const fetchedAt = useRef(Date.now());

  useEffect(() => {
    if (Date.now() - fetchedAt.current > NAVIGATION_MAX_AGE) {
      fetchedAt.current = Date.now();
      router.refresh();
    }
  }, [pathname, router]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible" && Date.now() - fetchedAt.current > VISIBLE_MAX_AGE) {
        fetchedAt.current = Date.now();
        router.refresh();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [router]);

  return null;
}
