/**
 * Cache tag on every request whose answer changes when a pair sells
 * (catalog, product, product lists). Revalidating it refreshes those pages.
 */
export const CATALOG_TAG = "catalog";

/** Timed refresh for the same requests, in seconds, as a fallback. */
export const CATALOG_REVALIDATE = 30;

export const catalogFetch = { next: { revalidate: CATALOG_REVALIDATE, tags: [CATALOG_TAG] } };
