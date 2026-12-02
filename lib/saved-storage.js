import { currentStoreId } from "@/lib/cart-storage";

/**
 * Where saved items (the wishlist) live in the browser: one list per shop and
 * per user, like the bag (lib/cart-storage.js). Signed in, this is a copy of
 * the account's list so hearts show at once; the account is the source of
 * truth (components/saved-sync.jsx). Browser only.
 */
const PREFIX = "saved";

/** "saved-<storeId>-<user>", user being a Clerk id or "anonymous". */
export const savedKey = (user) => {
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

export const readSaved = (user) => localStorage.getItem(savedKey(user));
export const writeSaved = (user, value) => localStorage.setItem(savedKey(user), value);
export const removeSaved = (user) => localStorage.removeItem(savedKey(user));

/** The saved items for this shop and user, as an array of { productId, savedAt, price, sold }. */
export const readSavedItems = (user) => {
  const items = parse(readSaved(user))?.state?.items;
  return Array.isArray(items) ? items.filter((i) => typeof i?.productId === "string") : [];
};
