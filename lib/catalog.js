/**
 * Catalog sort options. The backend does filtering, search ranking, sorting,
 * paging and facet counts at /catalog.
 */
export const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
];

export const isValidSort = (value) => SORTS.some((s) => s.value === value);
