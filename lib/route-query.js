/**
 * Catalog filters travel in the path, not the query string, so catalog pages can be cached
 * (ISR) per filter combination. The middleware turns `?size=38&sort=newest` into one
 * URL-safe path segment; pages turn it back into an object for readCatalogParams.
 *
 * Only the keys the catalog reads are kept, in a fixed order: tracking parameters
 * (utm_*, fbclid) and Next's own (_rsc) don't create extra cache entries.
 * Shared by middleware (edge) and server pages, so only web APIs are used here.
 */
export const CATALOG_KEYS = ["q", "query", "gender", "category", "size", "color", "minPrice", "maxPrice", "sort", "page"];

/** The segment for "no filters" (and for every page that isn't a catalog). */
export const NO_QUERY = "_";

const MAX_VALUE = 120;
const MAX_ENCODED = 600;

const toBase64Url = (text) => {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

const fromBase64Url = (segment) => {
  const b64 = segment.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
};

/**
 * @param {URLSearchParams} searchParams The visitor's query string.
 * @returns {string} The path segment: NO_QUERY, or the base64url of the kept parameters.
 */
export function encodeQuery(searchParams) {
  const kept = new URLSearchParams();
  for (const key of CATALOG_KEYS) {
    const value = searchParams.get(key);
    if (value) kept.set(key, value.slice(0, MAX_VALUE));
  }
  const text = kept.toString();
  if (!text) return NO_QUERY;
  const encoded = toBase64Url(text);
  return encoded.length <= MAX_ENCODED ? encoded : NO_QUERY;
}

/**
 * @param {string} segment The [q] path segment.
 * @returns {Record<string, string> | null} The catalog parameters, or null when the segment isn't one of ours.
 */
export function decodeQuery(segment) {
  if (!segment || segment === NO_QUERY) return {};
  if (!/^[A-Za-z0-9_-]+$/.test(segment) || segment.length > MAX_ENCODED) return null;
  try {
    return Object.fromEntries(new URLSearchParams(fromBase64Url(segment)));
  } catch {
    return null;
  }
}
