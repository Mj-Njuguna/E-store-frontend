"use client";

import { create } from "zustand";

/**
 * Store-wide shopping rules from the admin settings, set once per page by
 * <ShopSettings /> in the root layout so client components can read them.
 */
const useShop = create(() => ({
  /** Most pairs of one size a buyer can take in one order. */
  maxPerOrder: 2,
  /** Delivery options at checkout: [{ id, label, courier, fee, eta, destination }]. */
  delivery: [],
}));

export default useShop;
