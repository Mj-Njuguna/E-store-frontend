import "server-only";
import { notFound } from "next/navigation";

import { decodeQuery } from "@/lib/route-query";
import { DEFAULT_STORE_ID, isStoreId } from "@/lib/tenant";

/**
 * A page's URL parameters plus `storeId`: the shop the middleware put in the path
 * (app/[store]/[q]/...), or the default shop.
 * @param {Promise<Record<string, string>>} params The page's params (a Promise in Next.js 15)
 */
export async function pageParams(params) {
  const p = await params;
  return { ...p, storeId: isStoreId(p.store) ? p.store : DEFAULT_STORE_ID };
}

/**
 * The catalog filters carried in the [q] segment, as a plain object for readCatalogParams.
 * A segment the middleware didn't make is a wrong address: 404.
 * @param {string} q The [q] segment.
 */
export function searchOf(q) {
  const search = decodeQuery(q);
  if (search === null) notFound();
  return search;
}
