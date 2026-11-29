import "server-only";
import { headers } from "next/headers";

/**
 * Which shop this request is for (server side). The middleware resolves the
 * visitor's host (subdomain or custom domain) to a store id and passes it on
 * as the `x-store-id` request header; without one (the platform's own
 * addresses) the default store from NEXT_PUBLIC_API_URL is used.
 */
const DEFAULT_API = process.env.NEXT_PUBLIC_API_URL ?? "";

/** The backend origin, e.g. https://e-store-backend-seven.vercel.app */
export const BACKEND_ORIGIN = DEFAULT_API.replace(/\/api\/[^/]+\/?$/, "");
export const DEFAULT_STORE_ID = /\/api\/([^/]+)\/?$/.exec(DEFAULT_API)?.[1] ?? "";

/** Store ids are UUIDs; anything else falls back to the default store. */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getStoreId() {
  const id = (await headers()).get("x-store-id");
  return id && UUID.test(id) ? id : DEFAULT_STORE_ID;
}

/** The store-scoped API for this request, e.g. https://…/api/<storeId> */
export async function apiBase() {
  return `${BACKEND_ORIGIN}/api/${await getStoreId()}`;
}
