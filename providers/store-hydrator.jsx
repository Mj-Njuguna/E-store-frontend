"use client";

import { useEffect } from "react";
import useMySize from "@/hooks/use-my-size";

/** Loads persisted client stores after mount to avoid hydration mismatches. */
const StoreHydrator = () => {
  useEffect(() => {
    useMySize.persist.rehydrate();
  }, []);

  return null;
};

export default StoreHydrator;
