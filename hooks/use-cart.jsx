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
      /** Add a pair (or one more of it) and show the bag so the shopper sees what changed. */
      addItem: (data) => {
        const currentItems = get().items;
        const existingItem = currentItems.find((item) => item.id === data.id);

        if (existingItem) {
          set({
            items: currentItems.map((item) =>
              item.id === data.id
                ? { ...item, quantity: (item.quantity || 1) + 1 }
                : item
            ),
          });
        } else {
          set({ items: [...currentItems, { ...data, quantity: 1 }] });
        }

        useCartDrawer.getState().onOpen();
      },
      removeItem: (id) => {
        set({ items: get().items.filter((item) => item.id !== id) });
      },
      incrementItem: (id) => {
        set({
          items: get().items.map((item) =>
            item.id === id ? { ...item, quantity: (item.quantity || 1) + 1 } : item
          ),
        });
      },
      decrementItem: (id) => {
        const item = get().items.find((i) => i.id === id);
        if (!item) return;
        if ((item.quantity || 1) <= 1) {
          set({ items: get().items.filter((i) => i.id !== id) });
        } else {
          set({
            items: get().items.map((i) =>
              i.id === id ? { ...i, quantity: i.quantity - 1 } : i
            ),
          });
        }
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
          items.push({ ...item, ...fresh, quantity: item.quantity || 1 });
        }

        set({ items });
        return { changed, removed };
      },
      removeAll: () => set({ items: [] }),
    }),
    {
      name: "cart-storage",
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

/** Number of pairs in the bag (sum of quantities). */
export const selectItemCount = (state) =>
  state.items.reduce((sum, item) => sum + (item.quantity || 1), 0);

/** Bag total in cents, summed the same way as the backend. */
export const selectTotalCents = (state) =>
  state.items.reduce(
    (sum, item) => sum + Math.round(Number(item.price) * 100) * (item.quantity || 1),
    0
  );

export default useCart;
