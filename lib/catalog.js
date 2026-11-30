/**
 * Catalog helpers shared by the server pages. The backend does filtering,
 * search ranking, sorting, paging and facet counts at /catalog;
 * `emulateCatalog` reproduces the same result from the older /products
 * endpoint so the storefront keeps working against a backend without /catalog.
 */
import { euSize } from "@/lib/format";
import { GENDERS, matchesGender } from "@/lib/gender";
import { compareSizes } from "@/lib/templates";

export const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
];

export const isValidSort = (value) => SORTS.some((s) => s.value === value);

const keywordsOf = (q) => (q ?? "").toLowerCase().trim().split(/\s+/).filter(Boolean);
const list = (v) => (v ? String(v).split(",").filter(Boolean) : []);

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

/** Same response shape as GET /catalog (incl. disjunctive facets), built from a plain product list. */
export function emulateCatalog(products, params) {
  const { q, sort = "featured", limit = 12, offset = 0 } = params;
  const filters = {
    gender: list(params.gender),
    category: list(params.category),
    size: list(params.size),
    color: list(params.color),
  };
  const min = params.minPrice !== undefined ? Number(params.minPrice) : null;
  const max = params.maxPrice !== undefined ? Number(params.maxPrice) : null;

  const base = products
    .map((p) => ({ ...p, isSold: false, _rank: searchRank(p, q) }))
    .filter((p) => p._rank > 0);

  const matches = (p, skip) =>
    (skip === "gender" || !filters.gender.length || filters.gender.some((g) => matchesGender(p.gender, g))) &&
    (skip === "category" || !filters.category.length || filters.category.includes(p.category?.id)) &&
    (skip === "size" || !filters.size.length || filters.size.includes(euSize(p.size))) &&
    (skip === "color" || !filters.color.length || filters.color.includes(p.color?.id)) &&
    (skip === "price" || ((min === null || Number(p.price) >= min) && (max === null || Number(p.price) <= max)));

  // Disjunctive counts: each dimension ignores its own filter.
  const count = (dim, keyOf) => {
    const counts = new Map();
    for (const p of base) {
      const key = keyOf(p);
      if (!key) continue;
      if (!counts.has(key)) counts.set(key, { p, count: 0 });
      if (matches(p, dim)) counts.get(key).count += 1;
    }
    return counts;
  };

  const sizeCounts = Array.from(count("size", (p) => euSize(p.size)).entries())
    .map(([value, { count: c }]) => ({ value, count: c }))
    .sort((a, b) => compareSizes(a.value, b.value));
  const colors = Array.from(count("color", (p) => p.color?.id).values()).map(({ p, count: c }) => ({
    id: p.color.id, name: p.color.name, value: p.color.value, count: c,
  }));
  const categories = Array.from(count("category", (p) => p.category?.id).values()).map(({ p, count: c }) => ({
    id: p.category.id, name: p.category.name, count: c,
  }));
  const genderScope = base.filter((p) => matches(p, "gender"));
  const genders = GENDERS.map((g) => ({
    value: g.value,
    name: g.label,
    count: genderScope.filter((p) => matchesGender(p.gender, g.value)).length,
  })).filter((g) => g.count > 0 || filters.gender.includes(g.value));
  const priced = base.filter((p) => matches(p, "price")).map((p) => Number(p.price));

  const filtered = base.filter((p) => matches(p));
  const ordered = [...filtered].sort((a, b) =>
    q && sort === "featured" ? b._rank - a._rank || sorters.featured(a, b) : (sorters[sort] ?? sorters.featured)(a, b)
  );

  return {
    items: ordered.slice(offset, offset + limit).map(({ _rank, ...p }) => p),
    total: filtered.length,
    facets: {
      genders,
      sizes: sizeCounts.map((s) => s.value),
      sizeCounts,
      colors,
      categories,
      price: priced.length ? { min: Math.floor(Math.min(...priced)), max: Math.ceil(Math.max(...priced)) } : { min: 0, max: 0 },
    },
  };
}
