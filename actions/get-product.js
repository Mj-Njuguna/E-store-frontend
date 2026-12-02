import { apiFor } from "@/lib/tenant";
/**
 * Get a single product by ID
 * @param {string} storeId The shop (from params.store)
 * @param {string} id - Product ID
 * @returns {Promise<Object|null>} Product data or null
 */
import { catalogFetch } from "@/lib/cache-tags";


const getProduct = async (storeId, id) => {
  if (!id) {
    console.error("Missing product ID parameter");
    return null;
  }

  try {
    const res = await fetch(`${apiFor(storeId)}/products/${id}`, catalogFetch());

    if (!res.ok) {
      console.error(`Failed to fetch product: ${res.status}`);
      return null;
    }

    return res.json();
  } catch (error) {
    console.error('Error fetching product:', error);
    return null;
  }
};

export default getProduct;
