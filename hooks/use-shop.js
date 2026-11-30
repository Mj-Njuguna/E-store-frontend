"use client";

import { createContext, useContext } from "react";
import { create } from "zustand";

import { FALLBACK_TEMPLATE } from "@/lib/templates";

/**
 * The current shop's rules and API, from the admin settings. Rendering code
 * reads them from React context (set per request by <ShopSettings>), so
 * concurrent server renders for different shops never share values. Code
 * outside React (bag actions in the browser) reads the browser-only copy via
 * useShop.getState().
 */
export const SHOP_DEFAULTS = {
  /** Most pairs of one size a buyer can take in one order. */
  maxPerOrder: 2,
  /** Delivery options at checkout: [{ id, label, courier, fee, eta, destination }]. */
  delivery: [],
  /** What kind of shop: words, size system, label style (lib/templates.js). */
  template: FALLBACK_TEMPLATE,
  /** This shop's store-scoped API, e.g. https://…/api/<storeId>. */
  apiBase: process.env.NEXT_PUBLIC_API_URL,
};

export const ShopContext = createContext(SHOP_DEFAULTS);

/** Browser-only mirror for non-React code. Never written on the server. */
export const shopStore = create(() => SHOP_DEFAULTS);

/** Read a value for rendering: useShop((s) => s.maxPerOrder). */
const useShop = (selector) => selector(useContext(ShopContext));

/** Outside React (browser only): useShop.getState().apiBase */
useShop.getState = () => shopStore.getState();

export default useShop;
