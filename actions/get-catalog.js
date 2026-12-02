import { apiFor } from "@/lib/tenant";
import qs from "query-string";
import { catalogFetch } from "@/lib/cache-tags";


const EMPTY = { items: [], total: 0, facets: { genders: [], sizes: [], colors: [], categories: [] } };

/**
 * Filtered, sorted, paged products plus filter facets.
 * @param {string} storeId The shop (from params.store)
 * @param {{ q?: string, gender?: string, category?: string, size?: string, color?: string, sort?: string, limit?: number, offset?: number }} params
 */
const getCatalog = async (storeId, params = {}) => {
  const API = apiFor(storeId);
  const url = qs.stringifyUrl(
    { url: `${API}/catalog`, query: params },
    { skipNull: true, skipEmptyString: true }
  );

  try {
    const res = await fetch(url, catalogFetch());
    if (res.ok) {
      const data = await res.json();
      if (data && Array.isArray(data.items)) return data;
    }
    return EMPTY;
  } catch (error) {
    console.error("Error fetching catalog:", error);
    return EMPTY;
  }
};

export default getCatalog;
