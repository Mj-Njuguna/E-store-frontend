"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * For a dialog whose code loads on demand: `mounted` turns true on the first open and stays true
 * (so closing still animates), and `prefetch` starts the download early, on hover or focus.
 * @param {boolean} open Whether the dialog is open now.
 * @param {() => Promise<unknown>} load The dialog's dynamic import, e.g. () => import("./search-dialog").
 */
export default function useLazyOpen(open, load) {
  const [mounted, setMounted] = useState(open);
  useEffect(() => {
    if (open) setMounted(true);
  }, [open]);
  const prefetch = useCallback(() => {
    load().catch(() => {});
  }, [load]);
  return { mounted: mounted || open, prefetch };
}
