/**
 * Catalog helpers shared by the server pages. The backend does filtering,
 * search ranking, sorting and paging at /catalog; `emulateCatalog` reproduces
 * the same result from the older /products endpoint so the storefront keeps
 * working against a backend that doesn't have /catalog yet.
 */
import { euSize } from "@/lib/format";

export const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
];

export const isValidSort = (value) => SORTS.some((s) => s.value === value);

const keywordsOf = (q) => (q ?? "").toLowerCase().trim().split(/\s+/).filter(Boolean);

/** Higher is a better match; 0 means "doesn't match every keyword". */
export function searchRank(product, q) {
  const keywords = keywordsOf(q);
  if (keywords.length === 0) return 1;
  const name = (product.name ?? "").toLowerCase();
  const haystack = `${name} ${(product.category?.name ?? "").toLowerCase()} ${(product.color?.name ?? "").toLowerCase()}`;
  if (!keywords.every((kw) => haystack.includes(kw))) return 0;

  const query = keywords.join(" ");
  if (name === query) return 100;
  if (name.startsWith(query)) return 80;
  const words = name.split(/\s+/);
  if (keywords.some((kw) => words.some((w) => w.startsWith(kw)))) return 60;
  return 40;
}

const sorters = {
  featured: (a, b) => Number(b.isFeatured) - Number(a.isFeatured),
  newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  "price-asc": (a, b) => Number(a.price) - Number(b.price),
  "price-desc": (a, b) => Number(b.price) - Number(a.price),
};

/** Same response shape as GET /catalog, built from a plain product list. */
export function emulateCatalog(products, { q, category, size, color, sort = "featured", limit = 12, offset = 0 }) {
  const base = products
    .map((p) => ({ ...p, isSold: false, _rank: searchRank(p, q) }))
    .filter((p) => p._rank > 0 && (!category || p.category?.id === category));

  const sizes = Array.from(new Set(base.map((p) => euSize(p.size)).filter(Boolean))).sort(
    (a, b) => parseFloat(a) - parseFloat(b)
  );
  const colorMap = new Map();
  const categoryMap = new Map();
  for (const p of base) {
    if (p.color) colorMap.set(p.color.id, { ...p.color, count: (colorMap.get(p.color.id)?.count ?? 0) + 1 });
    if (p.category) categoryMap.set(p.category.id, { id: p.category.id, name: p.category.name, count: (categoryMap.get(p.category.id)?.count ?? 0) + 1 });
  }

  const filtered = base.filter((p) => (!size || euSize(p.size) === size) && (!color || p.color?.id === color));
  const ordered = [...filtered].sort((a, b) =>
    q && sort === "featured" ? b._rank - a._rank || sorters.featured(a, b) : (sorters[sort] ?? sorters.featured)(a, b)
  );

  return {
    items: ordered.slice(offset, offset + limit).map(({ _rank, ...p }) => p),
    total: filtered.length,
    facets: {
      sizes,
      colors: Array.from(colorMap.values()).map(({ id, name, value, count }) => ({ id, name, value, count })),
      categories: Array.from(categoryMap.values()),
    },
  };
}
