"use client";

import { useParams, usePathname } from "next/navigation";

/**
 * The address the shopper sees ("/saved", "/category/<id>"), for comparing
 * against links. usePathname() alone can return the internal path the
 * middleware rewrote the visit to ("/<storeId>/<q>/saved") on the first page
 * of a visit, because cached (ISR) pages are rendered under that path. After a
 * click it is the clean address again, so the prefix is removed only when present.
 */
const usePagePath = () => {
  const pathname = usePathname() || "/";
  const { store, q } = useParams() || {};
  if (!store || !q) return pathname;
  const prefix = `/${store}/${q}`;
  if (pathname === prefix) return "/";
  return pathname.startsWith(prefix + "/") ? pathname.slice(prefix.length) : pathname;
};

export default usePagePath;
