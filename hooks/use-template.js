"use client";

import { useMemo } from "react";

import useShop from "@/hooks/use-shop";
import { wordsOf } from "@/lib/templates";

/** The shop's template (client components). Server components read store.template. */
export const useTemplate = () => useShop((s) => s.template);

/** The shop's words for copy: w.items, w.Group, w.count(n), w.size(value). */
export const useWords = () => {
  const template = useTemplate();
  return useMemo(() => wordsOf(template), [template]);
};
