import { apiBase } from "@/lib/tenant";
import { catalogFetch } from "@/lib/cache-tags";
/**
 * Get all categories
 * @returns {Promise<Array>} Array of categories
 */

const getCategories = async () => {
  try {
    const res = await fetch(`${await apiBase()}/categories`, catalogFetch);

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
