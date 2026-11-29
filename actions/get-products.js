import { apiBase } from "@/lib/tenant";
import qs from "query-string";
import { catalogFetch } from "@/lib/cache-tags";


/**
 * Get products with optional filtering
 * @param {Object} query - Query parameters
 * @param {string} [query.categoryId] - Category ID to filter by
 * @param {string} [query.colorId] - Color ID to filter by
 * @param {string} [query.sizeId] - Size ID to filter by
 * @param {boolean} [query.isFeatured] - Whether to get featured products only
 * @returns {Promise<Array>} Array of products
 */
const getProducts = async (query = {}) => {
  try {
    const url = qs.stringifyUrl({
      url: `${await apiBase()}/products`,
      query: { 
        colorId: query.colorId,
        sizeId: query.sizeId,
        categoryId: query.categoryId,
        isFeatured: query.isFeatured,
      },
    });

    const res = await fetch(url, catalogFetch);

    if (!res.ok) {
      return [];
    }

    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error fetching products:', error);
    return [];
  }
};

export default getProducts;
