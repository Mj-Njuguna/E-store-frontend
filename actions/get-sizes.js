import { apiBase } from "@/lib/tenant";
import { catalogFetch } from "@/lib/cache-tags";
/**
 * Get all available sizes
 * @returns {Promise<Array>} Array of size objects
 */

const getSizes = async () => {
  try {
    const res = await fetch(`${await apiBase()}/sizes`, catalogFetch);

    if (!res.ok) {
      console.error(`Failed to fetch sizes: ${res.status}`);
      return [];
    }

    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error fetching sizes:', error);
    return [];
  }
};

export default getSizes;
