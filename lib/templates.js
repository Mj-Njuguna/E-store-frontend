/**
 * The shop's template (sneakers, clothing, general) arrives from the backend
 * with /storefront; see the backend's lib/templates.ts for what each field
 * means. This file only holds the Sneakers fallback (for a backend that
 * predates templates) and helpers that read a template.
 */

/** Used when the backend sends no template: the shop as it was before templates. */
export const FALLBACK_TEMPLATE = {
  id: "sneakers",
  name: "Sneakers",
  words: { item: "pair", items: "pairs", group: "brand", groups: "brands" },
  sizes: { system: "shoe", label: "EU size", presets: [] },
  audience: true,
  card: "shoebox",
  home: {
    sections: ["size", "brands", "pay"],
    heroTitle: "Sneakers in your size.",
    heroText: "Every pair here is one size, one colour. Tap your EU size and the pairs that fit move to the front.",
  },
  meta: {
    tagline: "Sneakers in your size, paid with M-Pesa",
    description: "Pairs listed by EU size. Pay with M-Pesa on your phone.",
  },
  theme: {
    font: "archivo",
    corners: "square",
    colors: {
      canvas: "#E6E6E3",
      paper: "#FFFFFF",
      ink: "#000000",
      muted: "#5C5C5A",
      rule: "#C9C9C5",
      accent: "#FF4F00",
      accentInk: "#000000",
    },
  },
};

const CARDS = ["shoebox", "tag", "plain"];
const FONTS = ["archivo", "bricolage", "fraunces", "syne", "unbounded"];
const CORNERS = ["square", "rounded"];
const SYSTEMS = ["shoe", "apparel", "simple"];
const HEX = /^#[0-9a-f]{6}$/i;

/** A template from the API, with every field present and safe (unknown values fall back). */
export function normalizeTemplate(raw) {
  const f = FALLBACK_TEMPLATE;
  if (!raw || typeof raw !== "object") return f;
  const colors = Object.fromEntries(
    Object.entries(f.theme.colors).map(([k, v]) => [k, HEX.test(raw.theme?.colors?.[k] ?? "") ? raw.theme.colors[k] : v])
  );
  return {
    id: typeof raw.id === "string" ? raw.id : f.id,
    name: raw.name || f.name,
    words: { ...f.words, ...(raw.words ?? {}) },
    sizes: {
      system: SYSTEMS.includes(raw.sizes?.system) ? raw.sizes.system : f.sizes.system,
      label: raw.sizes?.label || f.sizes.label,
      presets: Array.isArray(raw.sizes?.presets) ? raw.sizes.presets : [],
    },
    audience: typeof raw.audience === "boolean" ? raw.audience : f.audience,
    // Unknown label styles (a newer template) render as plain.
    card: CARDS.includes(raw.card) ? raw.card : "plain",
    home: { ...f.home, ...(raw.home ?? {}) },
    meta: { ...f.meta, ...(raw.meta ?? {}) },
    theme: {
      font: FONTS.includes(raw.theme?.font) ? raw.theme.font : "archivo",
      corners: CORNERS.includes(raw.theme?.corners) ? raw.theme.corners : "square",
      colors,
    },
  };
}

export const capitalize = (word) => (word ? word.charAt(0).toUpperCase() + word.slice(1) : "");

/** Count with the right word: (1, words) -> "1 pair", (3, words) -> "3 pairs". */
export const countOf = (n, words) => `${n} ${n === 1 ? words.item : words.items}`;

/** "#FF4F00" -> "255 79 0", for rgb(var(--c-accent) / <alpha>) in Tailwind. */
const rgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
};

const isLight = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255) > 140;
};

/** CSS variables for the theme colours, set on <html>. */
export const themeVars = (template) => {
  const c = template.theme.colors;
  return {
    // Inside accent panels (.on-box) ink becomes the accent's text colour, and
    // paper must contrast with it: white stays on orange, the accent itself on cobalt.
    "--c-box-paper": rgb(isLight(c.accentInk) ? c.accent : c.paper),
    "--c-canvas": rgb(c.canvas),
    "--c-paper": rgb(c.paper),
    "--c-ink": rgb(c.ink),
    "--c-muted": rgb(c.muted),
    "--c-rule": rgb(c.rule),
    "--c-accent": rgb(c.accent),
    "--c-on-accent": rgb(c.accentInk),
  };
};

// Letter sizes in shelf order. Same rules as the backend's compareSizes: keep in sync.
const LETTER_ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "2XL", "3XL", "XXXL", "4XL", "5XL"];
const letterRank = (v) => {
  const i = LETTER_ORDER.indexOf(String(v).trim().toUpperCase());
  return i === -1 ? null : i === 7 ? 6 : i === 9 ? 8 : i; // 2XL = XXL, XXXL = 3XL
};

/** Shelf order: XS to 5XL, then numbers (EU 36 to 48, waist 28 to 40), then anything else. */
export const compareSizes = (a, b) => {
  const la = letterRank(a);
  const lb = letterRank(b);
  if (la !== null || lb !== null) return la === null ? 1 : lb === null ? -1 : la - lb;
  const sa = String(a).trim();
  const sb = String(b).trim();
  const na = Number(sa);
  const nb = Number(sb);
  const aNum = sa !== "" && Number.isFinite(na);
  const bNum = sb !== "" && Number.isFinite(nb);
  if (aNum && bNum) return na - nb;
  if (aNum !== bNum) return aNum ? -1 : 1;
  return sa.localeCompare(sb);
};

/** A size filter value as shoppers read it: "EU 41" for shoes, "M" otherwise. */
export const sizeText = (value, system) => (system === "shoe" ? `EU ${value}` : String(value));

/**
 * Everything copy needs from a template: w.items ("pairs"), w.Group ("Brand"),
 * w.count(3) ("3 pairs"), w.size("41") ("EU 41"), w.sizeLabel ("EU size").
 */
export const wordsOf = (template) => {
  const { item, items, group, groups } = template.words;
  const system = template.sizes.system;
  return {
    item,
    items,
    group,
    groups,
    Item: capitalize(item),
    Items: capitalize(items),
    Group: capitalize(group),
    Groups: capitalize(groups),
    count: (n) => countOf(n, template.words),
    size: (value) => sizeText(value, system),
    /** What a size is called: "EU size", "Size", "Option". */
    sizeLabel: template.sizes.label,
    shoe: system === "shoe",
    /** "One size" shops: nothing to choose, so size pickers hide. */
    simple: system === "simple",
  };
};
