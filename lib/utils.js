import { clsx } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// Teach tailwind-merge the custom display font sizes from tailwind.config.js;
// otherwise it treats `text-display-xl` as a colour and drops it next to `text-ink`.
const twMerge = extendTailwindMerge({
  classGroups: {
    "font-size": [{ text: ["display-xl", "display-lg", "display-md"] }],
  },
});

/**
 * Combines class names with tailwind-merge for clean class merging
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}
