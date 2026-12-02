import useShop from "@/hooks/use-shop";

/**
 * The signed-in shopper's saved items on the backend (/me/saved). The backend
 * takes the shopper from the sign-in token. Browser only. Every call returns
 * null when the backend can't be reached or doesn't have saved items yet
 * (older deployment), so callers stay device-only.
 */
const api = () => useShop.getState().apiBase;

const call = async (getToken, path, init = {}) => {
  try {
    const token = await getToken();
    if (!token) return null;
    const res = await fetch(`${api()}/me/saved${path}`, {
      ...init,
      headers: { Authorization: `Bearer ${token}`, ...(init.body ? { "Content-Type": "application/json" } : {}) },
      cache: "no-store",
    });
    if (!res.ok) return { ok: false, status: res.status, message: (await res.json().catch(() => ({}))).message };
    return { ok: true, data: await res.json() };
  } catch {
    return null;
  }
};

/** [{ productId, savedAt, savedPrice, savedSold, product|null }] */
export const fetchSaved = (getToken) => call(getToken, "");

/** Merge this device's saves into the account; answers with the whole list. */
export const mergeSaved = (getToken, items) =>
  call(getToken, "", {
    method: "PUT",
    body: JSON.stringify({ items: items.map(({ productId, price, sold, savedAt }) => ({ productId, price, sold, savedAt })) }),
  });

export const saveOne = (getToken, productId) => call(getToken, `/${encodeURIComponent(productId)}`, { method: "PUT" });
export const unsaveOne = (getToken, productId) => call(getToken, `/${encodeURIComponent(productId)}`, { method: "DELETE" });

/** The account's list as device items (for the local copy). */
export const toDeviceItems = (rows) =>
  rows.map((r) => ({
    productId: r.productId,
    name: r.name ?? r.product?.name ?? "",
    savedAt: r.savedAt,
    price: Number(r.savedPrice) || 0,
    sold: Boolean(r.savedSold),
  }));
