"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import useCartDrawer from "@/hooks/use-cart-drawer";

/**
 * Storage key suffix: the signed-in user's id (set by AuthCheck) or "anonymous".
 * Must not go through useCart.getState(): the persisted bag is read while the
 * store is still being created, and touching useCart there throws, which
 * silently dropped the saved bag on every page load.
 */
const userKey = () => {
  const userId = typeof window !== "undefined" ? localStorage.getItem("userId") : null;
  return userId || "anonymous";
};

const useCart = create(
  persist(
    (set, get) => ({
      items: [],
      getUserKey: userKey,
      setItems: (items) => {
        set({ items });
      },
      /**
       * Add a pair and show the bag. Every listing is a single physical pair,
       * so adding one that is already in the bag just shows it again.
       */
      addItem: (data) => {
        if (!get().items.some((item) => item.id === data.id)) {
          set({ items: [...get().items, { ...data, quantity: 1 }] });
        }
        useCartDrawer.getState().onOpen();
      },
      removeItem: (id) => {
        set({ items: get().items.filter((item) => item.id !== id) });
      },
      /**
       * Replace cached product data with fresh data from the API.
       * Items missing from `freshProducts` are no longer for sale and are removed.
       * Returns { changed: string[], removed: string[] } (product names).
       */
      syncPrices: (freshProducts) => {
        const byId = new Map(freshProducts.map((p) => [p.id, p]));
        const changed = [];
        const removed = [];
        const items = [];

        for (const item of get().items) {
          const fresh = byId.get(item.id);
          if (!fresh) {
            removed.push(item.name);
            continue;
          }
          if (Number(fresh.price) !== Number(item.price)) changed.push(fresh.name);
          items.push({ ...item, ...fresh, quantity: 1 });
        }

        set({ items });
        return { changed, removed };
      },
      removeAll: () => set({ items: [] }),
    }),
    {
      name: "cart-storage",
      // Bags saved before listings were capped at one pair may hold quantities above 1.
      merge: (persisted, current) => ({
        ...current,
        ...persisted,
        items: (persisted?.items ?? []).map((item) => ({ ...item, quantity: 1 })),
      }),
      // Use user ID in storage key to separate cart data by user
      storage: createJSONStorage(() => ({
        setItem: (name, value) => {
          const key = `${name}-${userKey()}`;
          return localStorage.setItem(key, value);
        },
        getItem: (name) => {
          const key = `${name}-${userKey()}`;
          return localStorage.getItem(key);
        },
        removeItem: (name) => {
          const key = `${name}-${userKey()}`;
          return localStorage.removeItem(key);
        },
      })),
    }
  )
);

/** Number of pairs in the bag (one per listing). */
export const selectItemCount = (state) => state.items.length;

/** Bag total in cents, summed the same way as the backend. */
export const selectTotalCents = (state) =>
  state.items.reduce((sum, item) => sum + Math.round(Number(item.price) * 100), 0);

export default useCart;
