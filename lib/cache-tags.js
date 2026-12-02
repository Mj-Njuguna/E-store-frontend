/**
 * Cache tag on every request whose answer changes when a pair sells
 * (catalog, product, product lists). Revalidating it refreshes those pages.
 */
export const CATALOG_TAG = "catalog";

/** Timed refresh for the same requests, in seconds, as a fallback. */
export const CATALOG_REVALIDATE = 30;

/**
 * Fetch options for those requests. A function, so every fetch gets its own object: during a
 * cached render Next deletes `init.next` from the object it is given, so a shared object would
 * lose the tag after the first fetch, and pages would stop being tagged "catalog" (product
 * edits would then wait for the timed refresh instead of showing at once).
 */
export const catalogFetch = () => ({ next: { revalidate: CATALOG_REVALIDATE, tags: [CATALOG_TAG] } });
