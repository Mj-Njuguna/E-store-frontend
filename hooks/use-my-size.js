"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * The shopper's EU size, remembered across visits. Used to sort the home grid
 * and to mark pairs that fit (or warn when a pair is a different size).
 */
const useMySize = create(
  persist(
    (set) => ({
      size: null, // EU size string, e.g. "38.5"
      setSize: (size) => set({ size }),
      clearSize: () => set({ size: null }),
    }),
    // Rehydrated after mount by StoreHydrator, so server and first client render match.
    { name: "my-eu-size", skipHydration: true }
  )
);

export default useMySize;
