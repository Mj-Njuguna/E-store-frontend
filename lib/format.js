/**
 * Formatting helpers that return identical strings on the server and in the
 * browser (no Intl currency/locale differences), so they never cause
 * hydration mismatches.
 */
import { compareSizes } from "@/lib/templates";

const groupThousands = (n) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/** 1299 -> "KSh 1,299", 125.99 -> "KSh 125.99" */
export function formatKES(value) {
  const amount = Number(value) || 0;
  const cents = Math.round(amount * 100);
  const whole = Math.trunc(cents / 100);
  const fraction = Math.abs(cents % 100);
  const sign = cents < 0 ? "-" : "";
  return `KSh ${sign}${groupThousands(Math.abs(whole))}${fraction ? "." + String(fraction).padStart(2, "0") : ""}`;
}

/** EU size as a number-like string: size.value is stored as EU ("38.5"). */
export function euSize(size) {
  return size?.value ? String(size.value) : "";
}

const REGION_WORDS = { uk: "UK", us: "US", usa: "US", eu: "EU", mens: "Men's", womens: "Women's" };

/** Admin-entered regional size name ("uk 7", "us mens 6", "usa 8") -> "UK 7", "US Men's 6", "US 8". */
export function localSize(size) {
  if (!size?.name) return "";
  return size.name
    .trim()
    .split(/\s+/)
    .map((word) => REGION_WORDS[word.toLowerCase()] ?? word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/** Sorted unique EU sizes in stock across a product list. */
export function availableEuSizes(products) {
  const values = new Set(products.flatMap((p) => (Array.isArray(p.sizes) ? p.sizes : [euSize(p.size)])).filter(Boolean));
  return Array.from(values).sort(compareSizes);
}

/** "metallic pink" -> "Metallic pink" */
export function sentenceCase(text) {
  if (!text) return "";
  return text.charAt(0).toUpperCase() + text.slice(1);
}
