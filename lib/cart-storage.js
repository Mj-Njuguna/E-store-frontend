/**
 * Where a bag is saved in the browser: one bag per shop and per user.
 *
 * Shops can share an origin (the ?store= preview on the platform's own
 * address), so localStorage is shared too: the key must name the shop, or
 * one account sees the same bag in every shop. The shop comes from
 * <html data-store>, set by the server for this request and readable as soon
 * as any script runs. Browser only.
 */
const PREFIX = "cart-storage";

export const currentStoreId = () =>
  typeof document !== "undefined" ? document.documentElement.dataset.store || "" : "";

/** "cart-storage-<storeId>-<user>", user being a Clerk id or "anonymous". */
export const cartKey = (user) => {
  const store = currentStoreId();
  return store ? `${PREFIX}-${store}-${user}` : `${PREFIX}-${user}`;
};

const parse = (raw) => {
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

/** Lines belong to the shop they were added in (lines record the product's storeId). */
const ofStore = (store) => (item) => !item?.storeId || item.storeId === store;

/**
 * The saved bag (zustand's persisted JSON string) for this shop and user.
 * Bags saved before shops were separated ("cart-storage-<user>", lines from
 * every shop) are split on first read: this shop's lines move to its own key,
 * the rest stay behind for the other shops, and the old key goes once empty.
 */
export const readCart = (user) => {
  const store = currentStoreId();
  const key = cartKey(user);
  const own = parse(localStorage.getItem(key));
  if (!store) return own ? JSON.stringify(own) : null;

  const legacyKey = `${PREFIX}-${user}`;
  const legacy = parse(localStorage.getItem(legacyKey));
  const legacyItems = Array.isArray(legacy?.state?.items) ? legacy.state.items : [];
  const mine = legacyItems.filter((i) => i?.storeId === store);
  if (legacy) {
    const rest = legacyItems.filter((i) => i?.storeId && i.storeId !== store);
    if (rest.length) localStorage.setItem(legacyKey, JSON.stringify({ ...legacy, state: { ...legacy.state, items: rest } }));
    else localStorage.removeItem(legacyKey);
  }

  if (!own && mine.length === 0) return null;
  const base = own ?? legacy;
  const items = [...(Array.isArray(own?.state?.items) ? own.state.items : []), ...mine].filter(ofStore(store));
  // Keep one line per product and size if a moved line was already here.
  const seen = new Set();
  const unique = items.filter((i) => {
    const k = i.key ?? `${i.id}:${i.variantId ?? "legacy"}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  const value = JSON.stringify({ ...base, state: { ...(base.state ?? {}), items: unique } });
  if (mine.length) localStorage.setItem(key, value);
  return value;
};

/** The saved lines for this shop and user, as an array. */
export const readCartItems = (user) => parse(readCart(user))?.state?.items ?? [];

export const writeCart = (user, value) => localStorage.setItem(cartKey(user), value);
export const removeCart = (user) => localStorage.removeItem(cartKey(user));
