"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { readSaved, removeSaved, writeSaved } from "@/lib/saved-storage";

/** Most items kept saved (the backend allows the same). */
export const MAX_SAVED = 200;

/** Storage key suffix, as in use-cart.jsx: the signed-in user's id (set by AuthCheck) or "anonymous". */
const userKey = () => {
  const userId = typeof window !== "undefined" ? localStorage.getItem("userId") : null;
  return userId || "anonymous";
};

/** What a saved item remembers: when, its name, and the price and sold-out state then (for the Saved page's markers). */
const toItem = (product) => ({
  productId: product.id,
  name: product.name ?? "",
  savedAt: new Date().toISOString(),
  price: Number(product.priceMin ?? product.price) || 0,
  sold: Boolean(product.isSold),
});

/**
 * Saved items (the wishlist) for this shop and user, newest first. Works signed
 * out on this device; components/saved-sync.jsx keeps it in step with the
 * account when signed in. Read it after mount (useIsMounted), as the server
 * render knows nothing about it.
 */
const useSaved = create(
  persist(
    (set, get) => ({
      items: [],
      setItems: (items) => set({ items }),
      isSaved: (productId) => get().items.some((i) => i.productId === productId),
      /** Save, or unsave if saved. Returns true when it is now saved, false when removed, null when full. */
      toggle: (product) => {
        if (get().isSaved(product.id)) {
          set({ items: get().items.filter((i) => i.productId !== product.id) });
          return false;
        }
        if (get().items.length >= MAX_SAVED) return null;
        set({ items: [toItem(product), ...get().items] });
        return true;
      },
      remove: (productId) => set({ items: get().items.filter((i) => i.productId !== productId) }),
      /** Put one back (undo after the account refused a change). */
      restore: (item) => {
        if (!get().isSaved(item.productId)) set({ items: [item, ...get().items] });
      },
    }),
    {
      name: "saved",
      storage: createJSONStorage(() => ({
        setItem: (_name, value) => writeSaved(userKey(), value),
        getItem: () => readSaved(userKey()),
        removeItem: () => removeSaved(userKey()),
      })),
      merge: (persisted, current) => ({
        ...current,
        items: (Array.isArray(persisted?.items) ? persisted.items : []).filter((i) => typeof i?.productId === "string"),
      }),
    }
  )
);

export const selectSavedCount = (state) => state.items.length;

export default useSaved;
