/**
 * The browser-tab icon the storefront draws from the shop's logo when the owner
 * hasn't uploaded one. Its address carries what it is drawn from (logo style,
 * letters, accent), so a logo or colour change gives a new address and browsers
 * fetch the new icon instead of keeping the one they cached.
 *
 * The admin (backend lib/tab-icon.ts) builds the same address so its tab shows
 * the same icon: keep iconLetters and brandIconKey in sync with it.
 */

/** The letters on the drawn icon: the monogram, else the name's first letter. */
export const iconLetters = (store) =>
  (store.logo.style === "monogram" ? store.logo.monogram : store.name.trim()[0] ?? "E").toUpperCase();

/** e.g. "box-S-FF4F00": changes whenever the drawn icon would. */
export const brandIconKey = (store) =>
  [store.logo.style, iconLetters(store), store.template.theme.colors.accent.replace("#", "").toUpperCase()].join("-");

/** The drawn icon for a shop (relative to the storefront). */
export const brandIconPath = (storeId, store) => `/api/brand-icon/${storeId}?v=${encodeURIComponent(brandIconKey(store))}`;

/** The shop's tab icon: uploaded icon, else one cut from the uploaded symbol, else drawn. */
export const tabIconUrl = (storeId, store) => store.faviconUrl || store.logo.iconUrl || brandIconPath(storeId, store);
