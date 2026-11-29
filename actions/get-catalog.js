import { apiBase } from "@/lib/tenant";
import qs from "query-string";
import { emulateCatalog } from "@/lib/catalog";
import { catalogFetch } from "@/lib/cache-tags";


const EMPTY = { items: [], total: 0, facets: { genders: [], sizes: [], colors: [], categories: [] } };

/**
 * Filtered, sorted, paged products plus filter facets.
 * @param {{ q?: string, gender?: string, category?: string, size?: string, color?: string, sort?: string, limit?: number, offset?: number }} params
 */
const getCatalog = async (params = {}) => {
  const API = await apiBase();
  const url = qs.stringifyUrl(
    { url: `${API}/catalog`, query: params },
    { skipNull: true, skipEmptyString: true }
  );

  try {
    const res = await fetch(url, catalogFetch);
    if (res.ok) {
      const data = await res.json();
      if (data && Array.isArray(data.items)) return data;
    }
    // Backend without /catalog yet: build the same result from /products.
    if (res.status === 404) {
      const all = await fetch(`${API}/products`, catalogFetch);
      if (all.ok) {
        const products = await all.json();
        if (Array.isArray(products)) return emulateCatalog(products, params);
      }
    }
    return EMPTY;
  } catch (error) {
    console.error("Error fetching catalog:", error);
    return EMPTY;
  }
};

export default getCatalog;
