import { apiBase } from "@/lib/tenant";
/**
 * Get a billboard by ID
 * @param {string} id - Billboard ID
 * @returns {Promise<Object|null>} Billboard data or null
 */

const getBillboard = async (id) => {
  try {
    const res = await fetch(`${await apiBase()}/billboards/${id}`);

    if (!res.ok) {
      return null;
    }

    const data = await res.json();
    return data || null;
  } catch (error) {
    console.error('Error fetching billboard:', error);
    return null;
  }
};

export default getBillboard;
