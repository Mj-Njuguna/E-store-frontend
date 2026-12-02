"use server";

import { apiBase } from "@/lib/tenant";

import { revalidateTag } from "next/cache";

import { CATALOG_TAG } from "@/lib/cache-tags";


/**
 * After a payment completes, drop the cached catalog and product pages so
 * the pairs just bought show as sold right away, for every shopper, instead
 * of after the next timed refresh.
 *
 * Callable from the browser, so it first asks the backend whether this
 * payment really completed; anything else is ignored.
 * @param {string} checkoutRequestId
 * @returns {Promise<boolean>} true when the cache was refreshed
 */
export async function refreshAfterPayment(checkoutRequestId) {
  if (typeof checkoutRequestId !== "string" || !/^[\w-]{6,80}$/.test(checkoutRequestId)) return false;
  try {
    const res = await fetch(`${await apiBase()}/mpesa/status/${encodeURIComponent(checkoutRequestId)}`, { cache: "no-store" });
    if (!res.ok) return false;
    const data = await res.json();
    if (data?.status !== "completed") return false;
    revalidateTag(CATALOG_TAG);
    return true;
  } catch {
    return false;
  }
}
