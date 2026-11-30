/**
 * Sizes with stock. A product comes in one or more sizes (`variants`), each
 * with what's `available` right now and its own `price`. Older API responses
 * have a single `size` and no variants; these helpers read both shapes.
 */
import { euSize } from "@/lib/format";
import { compareSizes } from "@/lib/templates";

/** The product's sizes, in EU order. Legacy single-size products get one virtual size. */
export const variantsOf = (product) => {
  if (Array.isArray(product?.variants) && product.variants.length) return product.variants;
  if (!product?.size) return [];
  return [{ id: null, sizeId: product.size.id, size: product.size, available: product.isSold || product.isArchived ? 0 : 1, price: String(product.price) }];
};

/** Sizes that can be bought now. */
export const inStockVariants = (product) => variantsOf(product).filter((v) => v.available > 0);

/** EU values in stock, e.g. ["38", "39.5"]. */
export const sizesInStock = (product) =>
  Array.isArray(product?.sizes) ? product.sizes : inStockVariants(product).map((v) => euSize(v.size)).filter(Boolean);

/**
 * Short size text for previews: "EU 38", "EU 38, 39" or "EU 38–44" for shoes,
 * "M", "S, M" or "S–XL" otherwise. `shoe` is wordsOf(template).shoe.
 */
export const sizeSummary = (product, shoe = true) => {
  const sizes = [...sizesInStock(product)].sort(compareSizes);
  if (sizes.length === 0) return "Sold out";
  const prefix = shoe ? "EU " : "";
  if (sizes.length <= 2) return `${prefix}${sizes.join(", ")}`;
  return `${prefix}${sizes[0]}–${sizes[sizes.length - 1]}`;
};

/** The size to preselect: the shopper's saved size if in stock, else the only size in stock. */
export const defaultVariant = (product, mySize) => {
  const inStock = inStockVariants(product);
  return inStock.find((v) => euSize(v.size) === mySize) ?? (inStock.length === 1 ? inStock[0] : null);
};

/** Low stock worth telling the shopper about. */
export const LOW_STOCK = 3;

/** Bag line key: one line per product and size. */
export const lineKey = (productId, variantId) => `${productId}:${variantId ?? "legacy"}`;

/**
 * A bag line: the product's details with this size's size, price and
 * availability. Keeps everything that reads `item.size` / `item.price` working.
 */
export const toLine = (product, variant, quantity) => {
  const { variants: _variants, sizes: _sizes, ...rest } = product;
  return {
    ...rest,
    key: lineKey(product.id, variant.id),
    variantId: variant.id,
    size: variant.size,
    price: variant.price,
    available: variant.available,
    quantity,
  };
};
