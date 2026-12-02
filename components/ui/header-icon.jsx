import PropTypes from "prop-types";

import { cn } from "@/lib/utils";

/** Classes for a plain header icon button: no box, 44px to tap, dims on hover. */
export const headerIconClass = "relative flex h-11 w-11 shrink-0 items-center justify-center transition-opacity hover:opacity-70";

/**
 * The count on a header icon (saved, bag). Nothing at 0. `accent` gives the
 * bag the shop's accent so it stays the main action without a block of colour.
 */
export const CountBadge = ({ count, accent = false }) => {
  if (!count) return null;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "tabular absolute right-0 top-0.5 h-[1.125rem] min-w-[1.125rem] rounded-full border px-1 text-center text-[0.6875rem] font-bold leading-4",
        accent ? "border-ink bg-box text-on-box" : "border-ink bg-ink text-paper"
      )}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
};

CountBadge.propTypes = {
  count: PropTypes.number.isRequired,
  accent: PropTypes.bool,
};
