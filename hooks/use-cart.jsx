"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import useCartDrawer from "@/hooks/use-cart-drawer";
import useShop from "@/hooks/use-shop";
import { euSize } from "@/lib/format";
import { inStockVariants, lineKey, toLine, variantsOf } from "@/lib/variants";
import { readCart, removeCart, writeCart } from "@/lib/cart-storage";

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
       * Add one pair of a size and show the bag. Adding the same size again
       * raises its quantity, up to what's in stock and the store's per-order
       * limit. `variant` is one of `product.variants`; without it, the
       * product's only size in stock is used.
       */
      addItem: (product, variant) => {
        const chosen = variant ?? (inStockVariants(product).length === 1 ? inStockVariants(product)[0] : null);
        if (!chosen || chosen.available <= 0) return false;
        const key = lineKey(product.id, chosen.id);
        const cap = Math.min(chosen.available, useShop.getState().maxPerOrder);
        const existing = get().items.find((item) => lineKeyOf(item) === key);
        if (existing) {
          set({
            items: get().items.map((item) =>
              lineKeyOf(item) === key ? { ...toLine(product, chosen, Math.min(item.quantity + 1, cap)) } : item
            ),
          });
        } else {
          set({ items: [...get().items, toLine(product, chosen, 1)] });
        }
        useCartDrawer.getState().onOpen();
        return true;
      },
      /** Set a line's quantity (clamped to stock and the per-order limit); 0 removes it. */
      setQuantity: (key, quantity) => {
        const max = useShop.getState().maxPerOrder;
        set({
          items: get()
            .items.map((item) =>
              lineKeyOf(item) === key
                ? { ...item, quantity: Math.max(0, Math.min(quantity, item.available ?? 1, max)) }
                : item
            )
            .filter((item) => item.quantity > 0),
        });
      },
      removeItem: (key) => {
        set({ items: get().items.filter((item) => lineKeyOf(item) !== key) });
      },
      /**
       * Refresh lines from fresh product data: price, size details and what's
       * available. Lines whose product or size can't be bought any more are
       * removed; quantities above what's available are lowered.
       * Returns { changed: string[], removed: string[], lowered: string[] } (names).
       */
      syncPrices: (freshProducts) => {
        const byId = new Map(freshProducts.map((p) => [p.id, p]));
        const max = useShop.getState().maxPerOrder;
        const changed = [];
        const removed = [];
        const lowered = [];
        const items = [];

        for (const item of get().items) {
          const fresh = byId.get(item.id);
          const sizes = fresh ? variantsOf(fresh) : [];
          // Lines from before sizes had stock carry no variantId: match by EU size.
          const variant = item.variantId
            ? sizes.find((v) => v.id === item.variantId)
            : sizes.find((v) => euSize(v.size) === euSize(item.size));
          if (!fresh || !variant || variant.available <= 0) {
            removed.push(item.name);
            continue;
          }
          const quantity = Math.min(item.quantity || 1, variant.available, max);
          if (quantity < (item.quantity || 1)) lowered.push(fresh.name);
          if (Number(variant.price) !== Number(item.price)) changed.push(fresh.name);
          items.push(toLine(fresh, variant, quantity));
        }

        set({ items });
        return { changed, removed, lowered };
      },
      removeAll: () => set({ items: [] }),
    }),
    {
      name: "cart-storage",
      // Older bags: one pair per listing, no size key. They're matched to a size on the next sync.
      merge: (persisted, current) => ({
        ...current,
        ...persisted,
        items: (persisted?.items ?? []).map((item) => ({ ...item, quantity: Math.max(1, Number(item.quantity) || 1) })),
      }),
      // One bag per shop and user (lib/cart-storage.js).
      storage: createJSONStorage(() => ({
        setItem: (_name, value) => writeCart(userKey(), value),
        getItem: () => readCart(userKey()),
        removeItem: () => removeCart(userKey()),
      })),
    }
  )
);

/** Fresh data for just the bag's products (not the whole catalog), for syncPrices. */
export const bagProductsUrl = (apiBase, items) =>
  `${apiBase}/products?ids=${[...new Set(items.map((item) => item.id))].slice(0, 100).join(",")}`;

/** A line's key (older lines have none: product id plus "legacy"). */
export const lineKeyOf = (item) => item.key ?? lineKey(item.id, item.variantId);

/** Number of pairs in the bag. */
export const selectItemCount = (state) => state.items.reduce((n, item) => n + (item.quantity || 1), 0);

/** Bag total in cents, summed the same way as the backend (unit price x quantity). */
export const selectTotalCents = (state) =>
  state.items.reduce((sum, item) => sum + Math.round(Number(item.price) * 100) * (item.quantity || 1), 0);

export default useCart;
