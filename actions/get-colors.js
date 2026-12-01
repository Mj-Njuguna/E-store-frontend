import { apiBase } from "@/lib/tenant";
import { catalogFetch } from "@/lib/cache-tags";
/**
 * Get all available colors
 * @returns {Promise<Array>} Array of color objects
 */

const getColors = async () => {
  try {
    const res = await fetch(`${await apiBase()}/colors`, catalogFetch);

    if (!res.ok) {
      console.error(`Failed to fetch colors: ${res.status}`);
      return [];
    }

    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error fetching colors:', error);
    return [];
  }
};

export default getColors;
