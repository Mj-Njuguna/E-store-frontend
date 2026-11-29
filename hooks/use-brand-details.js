"use client";

import { useEffect, useState } from "react";
import qs from "query-string";
import useShop from "@/hooks/use-shop";

/** This shop's API, read at call time (browser only). */
const api = () => useShop.getState().apiBase;

/** id -> Promise<{ sizes, newest }>, kept for the visit so each brand is fetched once. */
const cache = new Map();

/** Sizes in stock (with counts) and the 4 newest pairs for one brand. Safe to call repeatedly. */
export const loadBrandDetails = (id) => {
  if (!id) return Promise.resolve(null);
  if (!cache.has(id)) {
    const url = qs.stringifyUrl({ url: `${api()}/catalog`, query: { category: id, sort: "newest", limit: 4 } });
    const request = fetch(url)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((data) => ({
        sizes: (data.facets?.sizeCounts ?? []).filter((s) => s.count > 0),
        newest: Array.isArray(data.items) ? data.items : [],
      }))
      .catch((error) => {
        cache.delete(id); // let the next hover try again
        throw error;
      });
    cache.set(id, request);
  }
  return cache.get(id);
};

/**
 * Details for the brand currently shown in a menu.
 * @returns {{ status: "idle" | "loading" | "ready" | "error", data: { sizes: Array, newest: Array } | null }}
 */
const useBrandDetails = (id) => {
  const [state, setState] = useState({ id: null, status: "idle", data: null });

  useEffect(() => {
    if (!id) return undefined;
    let live = true;
    setState((s) => (s.id === id && s.status === "ready" ? s : { id, status: "loading", data: null }));
    loadBrandDetails(id).then(
      (data) => live && setState({ id, status: "ready", data }),
      () => live && setState({ id, status: "error", data: null })
    );
    return () => {
      live = false;
    };
  }, [id]);

  return state.id === id ? state : { status: id ? "loading" : "idle", data: null };
};

export default useBrandDetails;
