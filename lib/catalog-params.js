import { isValidSort } from "@/lib/catalog";
import { isShopGender } from "@/lib/gender";

/** "38,39.5" -> ["38", "39.5"] */
export const listParam = (value) =>
  (value ?? "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);

const numberParam = (value) => {
  const n = Number(value);
  return value !== undefined && value !== "" && Number.isFinite(n) && n >= 0 ? String(Math.round(n)) : undefined;
};

/**
 * Normalise page URL params into catalog query params.
 * Multi-select dimensions are comma-separated (size=38,39.5).
 * `page` means "show this many pages", so Load more keeps earlier pairs on screen.
 */
export function readCatalogParams(searchParams, store) {
  const page = Math.min(Math.max(parseInt(searchParams.page, 10) || 1, 1), 20);
  const sort = isValidSort(searchParams.sort) ? searchParams.sort : undefined;
  const join = (v) => (listParam(v).length ? listParam(v).join(",") : undefined);

  const current = {
    q: searchParams.q || searchParams.query || undefined,
    gender: join(listParam(searchParams.gender).filter(isShopGender).join(",")),
    category: join(searchParams.category),
    size: join(searchParams.size),
    color: join(searchParams.color),
    minPrice: numberParam(searchParams.minPrice),
    maxPrice: numberParam(searchParams.maxPrice),
    sort,
    page: page > 1 ? page : undefined,
  };

  const query = {
    q: current.q,
    gender: current.gender,
    category: current.category,
    size: current.size,
    color: current.color,
    minPrice: current.minPrice,
    maxPrice: current.maxPrice,
    sort: sort ?? store.catalog.defaultSort,
    limit: store.catalog.pageSize * page,
    offset: 0,
  };
  return { current, query, page };
}

/** Number of active filter values (for the "Filters (3)" button). */
export const activeFilterCount = (current, hidden = []) =>
  ["gender", "category", "size", "color"]
    .filter((dim) => !hidden.includes(dim))
    .reduce((n, dim) => n + listParam(current[dim]).length, 0) +
  (current.minPrice || current.maxPrice ? 1 : 0);
