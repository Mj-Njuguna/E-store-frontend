"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import useShop from "@/hooks/use-shop";

/** This shop's API, read at call time (browser only). */
const api = () => useShop.getState().apiBase;

/**
 * The signed-in shopper's orders from the backend, which takes the shopper
 * from their sign-in token. `path`: "" for the list, "/<orderId>" for one.
 * Returns { status: "loading" | "signed-out" | "ready" | "missing" | "error", data, reload }.
 */
export default function useMyOrders(path = "") {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const [state, setState] = useState({ status: "loading", data: null });

  const load = useCallback(async () => {
    if (!isLoaded) return;
    if (!isSignedIn) return setState({ status: "signed-out", data: null });
    try {
      const token = await getToken();
      const res = await fetch(`${api()}/me/orders${path}`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      if (res.status === 404) return setState({ status: "missing", data: null });
      if (!res.ok) return setState({ status: "error", data: null });
      setState({ status: "ready", data: await res.json() });
    } catch {
      setState({ status: "error", data: null });
    }
  }, [isLoaded, isSignedIn, getToken, path]);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, reload: load };
}

/** Download an order's PDF receipt (the request carries the sign-in token, so it can't be a plain link). */
export async function downloadReceipt(getToken, orderId, ref) {
  const token = await getToken();
  const res = await fetch(`${api()}/me/orders/${orderId}/receipt`, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || "The receipt couldn't be made.");
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = `receipt-${ref}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
