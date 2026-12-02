import "server-only";
import { headers } from "next/headers";

/**
 * Which shop a request is for (server side). The middleware resolves the visitor's host
 * (subdomain or custom domain) to a store id, then rewrites the request to
 * /<storeId>/<query>/<path>: pages and layouts read the shop from `params.store` and
 * call `apiFor(storeId)`, which keeps them cacheable. Server actions and route handlers
 * use `apiBase()`, which reads the same id from the `x-store-id` request header.
 * Without a match (the platform's own addresses) the default store from
 * NEXT_PUBLIC_API_URL is used.
 */
const DEFAULT_API = process.env.NEXT_PUBLIC_API_URL ?? "";

/** The backend origin, e.g. https://e-store-backend-seven.vercel.app */
export const BACKEND_ORIGIN = DEFAULT_API.replace(/\/api\/[^/]+\/?$/, "");
export const DEFAULT_STORE_ID = /\/api\/([^/]+)\/?$/.exec(DEFAULT_API)?.[1] ?? "";

/** Store ids are UUIDs; anything else falls back to the default store. */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isStoreId = (id) => typeof id === "string" && UUID.test(id);

/** The store-scoped API for a shop, e.g. https://…/api/<storeId> */
export function apiFor(storeId) {
  return `${BACKEND_ORIGIN}/api/${isStoreId(storeId) ? storeId : DEFAULT_STORE_ID}`;
}

/** For server actions and route handlers: the shop from the middleware's header. */
export async function getStoreId() {
  const id = (await headers()).get("x-store-id");
  return isStoreId(id) ? id : DEFAULT_STORE_ID;
}

/** For server actions and route handlers: this request's store-scoped API. */
export async function apiBase() {
  return apiFor(await getStoreId());
}
