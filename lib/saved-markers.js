/**
 * What changed since a pair was saved, for the line under its card on the
 * Saved page. `item` is the saved item ({ price, sold } at save time),
 * `product` the product now (null when it's no longer sold).
 * Returns null, or { kind: "gone" | "sold" | "back" | "drop", was?, stillSold? }.
 */
export const markerOf = (item, product) => {
  if (!product) return { kind: "gone" };
  if (product.isSold) return { kind: "sold", stillSold: Boolean(item.sold) };
  if (item.sold) return { kind: "back" };
  const now = Number(product.priceMin ?? product.price);
  const was = Number(item.price);
  if (was > 0 && now > 0 && now < was) return { kind: "drop", was };
  return null;
};
