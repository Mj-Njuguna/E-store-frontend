import { ImageResponse } from "next/og";

import getStorefront, { DEFAULT_STOREFRONT } from "@/actions/get-storefront";
import { iconLetters } from "@/lib/brand-icon";
import { isStoreId } from "@/lib/tenant";

export const revalidate = 300;

// Drawn on first request per shop, then cached.
export async function generateStaticParams() {
  return [];
}

const SIZE = 64;
const INK = "#000000";
const PAPER = "#FFFFFF";

/** Archivo Black-weight glyphs for just these letters; null if Google Fonts can't be reached. */
const loadFont = async (text) => {
  try {
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@112,900&text=${encodeURIComponent(text)}`, {
        next: { revalidate: 86400 },
      })
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    return url ? await (await fetch(url, { next: { revalidate: 86400 } })).arrayBuffer() : null;
  } catch {
    return null;
  }
};

/**
 * Browser-tab icon drawn from the shop's logo when the owner hasn't uploaded one:
 * box label -> letter in a ruled box with a strip in the shop's accent;
 * monogram -> its letters with an accent corner; otherwise a letter with an accent square.
 *
 * GET /api/brand-icon/<storeId>?v=<key>. Addressed by store id (not the visitor's
 * host) so the admin can show the same icon; `v` (lib/brand-icon.js) changes with
 * the logo, so browsers never keep an old one. The storefront tag refreshes it
 * when the owner saves.
 */
export async function GET(_req, { params }) {
  const { storeId } = await params;
  if (!isStoreId(storeId)) return new Response("Not found", { status: 404 });
  const store = await getStorefront(storeId);
  // Backend unreachable or no such shop: fail rather than cache a stand-in icon.
  // On a timed refresh Next then keeps serving the last good one.
  if (store === DEFAULT_STOREFRONT) throw new Error(`No storefront for ${storeId}`);
  const { logo } = store;
  // The shop's accent (Theme page), as on the logo itself.
  const BOX = store.template.theme.colors.accent;
  const letters = iconLetters(store);
  const font = await loadFont(letters);
  const fontFamily = font ? "Archivo" : "sans-serif";
  const fontSize = letters.length > 2 ? 22 : letters.length === 2 ? 27 : 34;

  const body =
    logo.style === "box" ? (
      <div style={{ width: SIZE, height: SIZE, display: "flex", border: `4px solid ${INK}`, background: PAPER }}>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", fontSize, fontWeight: 900, color: INK, fontFamily }}>
          {letters}
        </div>
        <div style={{ width: 12, background: BOX, borderLeft: `4px solid ${INK}` }} />
      </div>
    ) : (
      <div style={{ width: SIZE, height: SIZE, display: "flex", alignItems: "center", justifyContent: "center", background: INK, position: "relative" }}>
        <div style={{ display: "flex", fontSize, fontWeight: 900, color: PAPER, fontFamily, letterSpacing: -1 }}>{letters}</div>
        {logo.style === "monogram" ? (
          <div style={{ position: "absolute", top: 0, right: 0, width: 0, height: 0, borderTop: `20px solid ${BOX}`, borderLeft: "20px solid transparent" }} />
        ) : (
          <div style={{ position: "absolute", right: 8, bottom: 8, width: 9, height: 9, background: BOX }} />
        )}
      </div>
    );

  return new ImageResponse(body, {
    width: SIZE,
    height: SIZE,
    fonts: font ? [{ name: "Archivo", data: font, weight: 900, style: "normal" }] : undefined,
    // Not ImageResponse's default (immutable for a year): a day at most, in case
    // the address is ever reused for a changed icon.
    headers: { "Cache-Control": "public, max-age=86400" },
  });
}
