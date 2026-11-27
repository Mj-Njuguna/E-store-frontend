import { isValidSort } from "@/lib/catalog";

/**
 * Normalise page URL params into catalog query params.
 * `page` means "show this many pages", so Load more keeps earlier pairs on screen.
 */
export function readCatalogParams(searchParams, store) {
  const page = Math.min(Math.max(parseInt(searchParams.page, 10) || 1, 1), 20);
  const sort = isValidSort(searchParams.sort) ? searchParams.sort : undefined;
  const current = {
    q: searchParams.q || searchParams.query || undefined,
    category: searchParams.category || undefined,
    size: searchParams.size || undefined,
    color: searchParams.color || undefined,
    sort,
    page: page > 1 ? page : undefined,
  };
  const query = {
    q: current.q,
    category: current.category,
    size: current.size,
    color: current.color,
    sort: sort ?? store.catalog.defaultSort,
    limit: store.catalog.pageSize * page,
    offset: 0,
  };
  return { current, query, page };
}
