import { apiFor } from "@/lib/tenant";
import { catalogFetch } from "@/lib/cache-tags";
/**
 * Get a single category by ID
 * @param {string} storeId The shop (from params.store)
 * @param {string} id - Category ID
 * @returns {Promise<Object>} Category data
 */

const getCategory = async (storeId, id) => {
  if (!id) {
    console.error("Missing category ID parameter");
    return { name: "Not Found", billboard: { label: "Category Not Found" } };
  }

  try {
    const res = await fetch(`${apiFor(storeId)}/categories/${id}`, catalogFetch());

    if (!res.ok) {
      throw new Error(`Failed to fetch category: ${res.status}`);
    }

    return res.json();
  } catch (error) {
    console.error("Error fetching category:", error);
    return { name: "Error", billboard: { label: "Error Loading Category" } };
  }
};

export default getCategory;