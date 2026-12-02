import { apiFor } from "@/lib/tenant";

/**
 * One Help page the store wrote: { slug, title, body, updatedAt }, or null
 * when it doesn't exist (empty pages are hidden).
 * @param {string} storeId The shop (from params.store)
 * @param {string} slug delivery | returns | privacy | terms
 */
const getPolicy = async (storeId, slug) => {
  try {
    const res = await fetch(`${apiFor(storeId)}/policies/${encodeURIComponent(slug)}`, { next: { revalidate: 60, tags: ["storefront"] } });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.body ? data : null;
  } catch {
    return null;
  }
};

export default getPolicy;
