import { timingSafeEqual } from "crypto";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

import { CATALOG_TAG } from "@/lib/cache-tags";

/**
 * The backend calls this after an admin edit (products, sizes, settings…)
 * so shoppers see it now instead of after the timed refresh.
 * POST with header `x-revalidate-secret: <REVALIDATE_SECRET>` and body
 * { tags: ["catalog", "storefront"] }. The same secret is set on both Vercel
 * projects; without it this route refuses everything.
 */
const ALLOWED = new Set([CATALOG_TAG, "storefront"]);

const sameSecret = (given, expected) => {
  const a = Buffer.from(String(given ?? ""));
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
};

export async function POST(req) {
  const secret = process.env.REVALIDATE_SECRET ?? "";
  if (secret.length < 32) return NextResponse.json({ message: "Refresh isn't set up" }, { status: 503 });
  if (!sameSecret(req.headers.get("x-revalidate-secret"), secret)) {
    return NextResponse.json({ message: "Not allowed" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const tags = Array.isArray(body?.tags) ? body.tags.filter((t) => ALLOWED.has(t)) : [];
  if (tags.length === 0) return NextResponse.json({ message: "Give tags: catalog and/or storefront" }, { status: 400 });
  for (const tag of tags) revalidateTag(tag);
  return NextResponse.json({ revalidated: tags });
}
