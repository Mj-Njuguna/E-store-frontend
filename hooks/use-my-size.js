"use client";

import { useEffect, useState } from "react";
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

/**
 * The saved size for rendering: null until this component has mounted.
 * Pages stream in after the layout, so the saved size can already be loaded
 * when a page hydrates; reading it straight away made the first client
 * render differ from the server's (React error 418).
 */
export const useSavedSize = () => {
  const size = useMySize((state) => state.size);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? size : null;
};
