"use client";

import { useEffect } from "react";
import { useAuth } from "@clerk/nextjs";

import useSaved from "@/hooks/use-saved";
import { fetchSaved, mergeSaved, toDeviceItems } from "@/lib/saved-api";
import { currentStoreId } from "@/lib/cart-storage";
import { readSavedItems, removeSaved } from "@/lib/saved-storage";

/** One account read per tab and shop (a full reload in the same tab reuses the local copy). */
const syncedKey = (userId) => `saved-synced-${currentStoreId()}-${userId}`;

const newestFirst = (a, b) => String(b.savedAt ?? "").localeCompare(String(a.savedAt ?? ""));

/**
 * Keeps saved items in step with the shopper's account.
 * - Signing in: saves made signed out on this device are merged into the
 *   account, then the account's list becomes this device's copy. Only those
 *   signed-out saves are sent, never the old local copy, so something removed
 *   on another device doesn't come back.
 * - Signed in, first page of a tab: read the account once, so saves from
 *   other devices show.
 * - Signed out: the device's own list.
 * If the account can't be reached the device list is kept and nothing is said.
 */
const SavedSync = () => {
  const { isLoaded, userId, getToken } = useAuth();

  useEffect(() => {
    if (!isLoaded) return;
    let cancelled = false;

    if (!userId) {
      // AuthCheck has dropped the user id: show this device's signed-out list (unless it already is).
      const signedOutList = readSavedItems("anonymous");
      const current = useSaved.getState().items;
      const same = current.length === signedOutList.length && current.every((i, n) => i.productId === signedOutList[n].productId);
      if (!same) useSaved.setState({ items: signedOutList });
      return;
    }

    // Same key AuthCheck sets; set here too so the order of the two effects doesn't matter.
    localStorage.setItem("userId", userId);
    const signedOut = readSavedItems("anonymous");
    const local = readSavedItems(userId);
    const known = new Set(local.map((i) => i.productId));
    useSaved.setState({ items: [...local, ...signedOut.filter((i) => !known.has(i.productId))].sort(newestFirst) });
    removeSaved("anonymous");

    let synced = false;
    try {
      synced = sessionStorage.getItem(syncedKey(userId)) === "1";
    } catch {}
    if (synced && signedOut.length === 0) return;

    (async () => {
      const res = signedOut.length ? await mergeSaved(getToken, signedOut) : await fetchSaved(getToken);
      if (cancelled || !res?.ok || !Array.isArray(res.data)) return;
      useSaved.setState({ items: toDeviceItems(res.data) });
      try {
        sessionStorage.setItem(syncedKey(userId), "1");
      } catch {}
    })();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, userId, getToken]);

  return null;
};

export default SavedSync;
