"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import useSaved from "@/hooks/use-saved";
import useShop from "@/hooks/use-shop";

/** The backend's ids filter takes up to 100 at a time. */
const CHUNK = 100;

/**
 * The saved items with their products as they are now, from
 * /products?ids=... (the same for signed-in and signed-out shoppers: the saved
 * list is already in step with the account). Products the shop no longer
 * sells come back as null. Removing an item doesn't refetch; items added later
 * (e.g. arriving from the account) are fetched on their own.
 * Returns { status: "loading" | "ready" | "error", rows: [{ item, product|null }] }.
 */
export default function useSavedProducts() {
  const items = useSaved((s) => s.items);
  const [products, setProducts] = useState(() => new Map());
  const [status, setStatus] = useState("loading");
  const asked = useRef(new Set());

  useEffect(() => {
    const missing = items.map((i) => i.productId).filter((id) => !asked.current.has(id));
    if (missing.length === 0) {
      setStatus((s) => (s === "loading" ? "ready" : s));
      return undefined;
    }
    missing.forEach((id) => asked.current.add(id));
    const controller = new AbortController();
    let done = false;
    const api = useShop.getState().apiBase;
    const chunks = [];
    for (let i = 0; i < missing.length; i += CHUNK) chunks.push(missing.slice(i, i + CHUNK));

    Promise.all(
      chunks.map((ids) =>
        fetch(`${api}/products?ids=${ids.join(",")}`, { cache: "no-store", signal: controller.signal }).then((res) => {
          if (!res.ok) throw new Error(String(res.status));
          return res.json();
        })
      )
    )
      .then((lists) => {
        done = true;
        const found = new Map(lists.flat().map((p) => [p.id, p]));
        setProducts((prev) => {
          const next = new Map(prev);
          missing.forEach((id) => next.set(id, found.get(id) ?? null));
          return next;
        });
        setStatus("ready");
      })
      .catch((error) => {
        if (error?.name === "AbortError") return;
        // Not fetched: ask again when the list next changes.
        missing.forEach((id) => asked.current.delete(id));
        setStatus("error");
      });
    return () => {
      // The list changed before the answer came: the next run asks for these again.
      if (!done) missing.forEach((id) => asked.current.delete(id));
      controller.abort();
    };
  }, [items]);

  const rows = useMemo(
    () => items.filter((i) => products.has(i.productId)).map((item) => ({ item, product: products.get(item.productId) })),
    [items, products]
  );

  return { status, rows };
}
