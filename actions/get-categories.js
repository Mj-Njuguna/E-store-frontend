import { apiFor } from "@/lib/tenant";
import { catalogFetch } from "@/lib/cache-tags";
/**
 * Get all categories
 * @param {string} storeId The shop (from params.store)
 * @returns {Promise<Array>} Array of categories
 */

const getCategories = async (storeId) => {
  try {
    const res = await fetch(`${apiFor(storeId)}/categories`, catalogFetch());

    if (!res.ok) {
      return [];
    }

    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
};

export default getCategories;
