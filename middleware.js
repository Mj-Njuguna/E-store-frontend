import { NextResponse } from "next/server";
import { clerkMiddleware } from "@clerk/nextjs/server";

import { encodeQuery, NO_QUERY } from "@/lib/route-query";

/**
 * Which shop is this visit for? Decided once per request, then the visit is
 * rewritten to /<storeId>/<query>/<path> (app/[store]/[q]/...), so pages read
 * the shop from their params and can be cached per shop. The browser keeps the
 * clean address. The id also goes out as the `x-store-id` request header for
 * server actions and route handlers (lib/tenant.js).
 *
 * <query> is "_", or on catalog pages (home, brand, Male/Female/Kids, search)
 * the filters from the query string in one path segment (lib/route-query.js).
 *
 * - <slug>.<PLATFORM_DOMAIN>   the shop with that address (kicks.yourplatform.co.ke)
 * - a vendor's own domain      the shop that registered it
 * - the platform's own hosts   (PLATFORM_DOMAIN itself, *.vercel.app, localhost) the default
 *                              shop; `?store=<slug>` previews another live shop there and is
 *                              remembered in a cookie, `?store=` clears it.
 * Unknown, pending or suspended shops get a plain "shop not found" page.
 */
const DEFAULT_API = process.env.NEXT_PUBLIC_API_URL ?? "";
const BACKEND = DEFAULT_API.replace(/\/api\/[^/]+\/?$/, "");
const DEFAULT_STORE_ID = /\/api\/([^/]+)\/?$/.exec(DEFAULT_API)?.[1] ?? "";
/** Pages whose content depends on the query string. */
const CATALOG_PATH = /^\/(?:|category\/[^/]+\/?|shop\/[^/]+\/?|search\/?)$/;
const PLATFORM = (process.env.PLATFORM_DOMAIN ?? "").toLowerCase().replace(/^www\./, "");
const PREVIEW_COOKIE = "shop-preview";

// host/slug -> { id, until }. Per server instance; a minute keeps lookups cheap without going stale for long.
const cache = new Map();
const TTL_HIT = 60_000;
const TTL_MISS = 20_000;

async function resolve(query) {
  const hit = cache.get(query);
  if (hit && hit.until > Date.now()) return hit.id;
  let id = null;
  try {
    const res = await fetch(`${BACKEND}/api/resolve?${query}`, { cache: "no-store" });
    if (res.ok) id = (await res.json()).storeId ?? null;
    else if (res.status !== 404) return hit?.id ?? null; // backend trouble: keep the last answer
  } catch {
    return hit?.id ?? null;
  }
  cache.set(query, { id, until: Date.now() + (id ? TTL_HIT : TTL_MISS) });
  return id;
}

const isPlatformHost = (host) =>
  host === "localhost" || host === "127.0.0.1" || host.endsWith(".vercel.app") || (PLATFORM && (host === PLATFORM || host === `www.${PLATFORM}`));

const SLUG = /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/;

const notFound = () =>
  new NextResponse(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Shop not found</title></head>` +
      `<body style="margin:0;font-family:system-ui,sans-serif;background:#E6E6E3;color:#000;display:grid;place-items:center;min-height:100vh">` +
      `<main style="max-width:28rem;padding:2rem"><h1 style="font-size:2rem;margin:0">This shop isn't here.</h1>` +
      `<p style="color:#5C5C5A">Check the address, or the shop may not be open yet.</p></main></body></html>`,
    { status: 404, headers: { "content-type": "text/html; charset=utf-8" } }
  );

export default clerkMiddleware(async (_auth, req) => {
  const host = (req.headers.get("host") ?? "").toLowerCase().split(":")[0];
  const url = req.nextUrl;
  let query = null;
  let setPreview;

  if (PLATFORM && host.endsWith(`.${PLATFORM}`) && host !== `www.${PLATFORM}`) {
    const slug = host.slice(0, -(PLATFORM.length + 1));
    if (!SLUG.test(slug)) return notFound();
    query = `slug=${slug}`;
  } else if (isPlatformHost(host)) {
    const param = url.searchParams.get("store");
    if (param !== null) {
      setPreview = param.toLowerCase();
      if (setPreview && !SLUG.test(setPreview)) return notFound();
    }
    const preview = setPreview ?? req.cookies.get(PREVIEW_COOKIE)?.value ?? "";
    if (preview) query = `slug=${preview}`;
  } else {
    query = `host=${encodeURIComponent(host.replace(/^www\./, ""))}`;
  }

  const headers = new Headers(req.headers);
  headers.delete("x-store-id"); // never trust one sent by the visitor
  let storeId = DEFAULT_STORE_ID;
  if (query) {
    storeId = await resolve(query);
    if (!storeId) return notFound();
  }
  headers.set("x-store-id", storeId);

  // API routes (the revalidate webhook) aren't per shop pages: no rewrite.
  let res;
  if (url.pathname.startsWith("/api/")) {
    res = NextResponse.next({ request: { headers } });
  } else {
    const q = CATALOG_PATH.test(url.pathname) ? encodeQuery(url.searchParams) : NO_QUERY;
    const target = url.clone();
    // The prefix always comes from here, never from the visitor's path.
    target.pathname = `/${storeId}/${q}${url.pathname === "/" ? "" : url.pathname}`;
    res = NextResponse.rewrite(target, { request: { headers } });
  }
  if (setPreview !== undefined) {
    if (setPreview) res.cookies.set(PREVIEW_COOKIE, setPreview, { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 });
    else res.cookies.delete(PREVIEW_COOKIE);
  }
  return res;
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
