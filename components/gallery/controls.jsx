import { ChevronLeft, ChevronRight } from "lucide-react";
import PropTypes from "prop-types";

import { cn } from "@/lib/utils";

/** "2 / 5" in the box-label style. */
export const Counter = ({ index, count, className }) => (
  <span className={cn("width-wide tabular border border-ink bg-paper px-2.5 py-1 text-sm font-extrabold", className)} aria-hidden="true">
    {index + 1} / {count}
  </span>
);
Counter.propTypes = { index: PropTypes.number.isRequired, count: PropTypes.number.isRequired, className: PropTypes.string };

export const ArrowButtons = ({ onPrev, onNext, className }) => (
  <span className={cn("flex", className)}>
    <button type="button" onClick={onPrev} aria-label="Previous photo" className="flex h-12 w-12 items-center justify-center border border-ink bg-paper transition-colors hover:bg-box hover:text-on-box">
      <ChevronLeft size={22} aria-hidden="true" />
    </button>
    <button type="button" onClick={onNext} aria-label="Next photo" className="-ml-px flex h-12 w-12 items-center justify-center border border-ink bg-paper transition-colors hover:bg-box hover:text-on-box">
      <ChevronRight size={22} aria-hidden="true" />
    </button>
  </span>
);
ArrowButtons.propTypes = { onPrev: PropTypes.func.isRequired, onNext: PropTypes.func.isRequired, className: PropTypes.string };
