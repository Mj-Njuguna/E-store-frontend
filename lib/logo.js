/**
 * Store logo helpers. The backend (lib/logo.ts) owns the logic; this mirrors
 * what the storefront needs when it talks to an older backend.
 */

export const LOGO_SCALE = { sm: 0.85, md: 1, lg: 1.2 };

/** "Nairobi Kicks" -> "NK", "Sneakers" -> "SN". */
export const initialsOf = (name) => {
  const words = String(name ?? "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "E";
  const letters = words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2);
  return letters.toUpperCase();
};

/** Fill in a full logo object from whatever the backend sent. */
export const normalizeLogo = (data, name) => {
  const logo = data?.logo ?? {};
  const imageUrl = logo.imageUrl ?? data?.logoUrl ?? "";
  const imageStyle = logo.style === "symbol" || logo.style === "image";
  return {
    style: logo.style ? (imageStyle && !imageUrl ? "box" : logo.style) : imageUrl ? "image" : "box",
    size: LOGO_SCALE[logo.size] ? logo.size : "md",
    monogram: logo.monogram || initialsOf(name),
    imageUrl,
    footer: logo.footer ?? (data?.logo ? "same" : "white"),
    darkImageUrl: logo.darkImageUrl ?? "",
    iconUrl: logo.iconUrl ?? "",
  };
};
