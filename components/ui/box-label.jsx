import PropTypes from "prop-types";

import { cn } from "@/lib/utils";
import { euSize, localSize, sentenceCase } from "@/lib/format";

/**
 * The shoebox end-label: EU size large, the regional size and colour beside it.
 * It carries the facts a sneaker buyer checks first, in the format they already know.
 */
const BoxLabel = ({ size, sizes, color, large = false, className }) => {
  // Several sizes in stock: the EU slot shows the range, the size slot how many.
  const many = Array.isArray(sizes) && sizes.length > 1;
  const sorted = many ? [...sizes].sort((a, b) => parseFloat(a) - parseFloat(b)) : [];
  const eu = many ? `${sorted[0]}–${sorted[sorted.length - 1]}` : euSize(size);
  const regional = many ? `${sizes.length} sizes` : localSize(size);

  return (
    <dl
      className={cn(
        "grid border-t border-ink",
        // Compact labels stack the colour under the sizes on phones (2-up grid is narrow).
        large ? "grid-cols-[auto_1fr_1fr] border border-ink bg-paper" : "grid-cols-[auto_1fr] sm:grid-cols-[auto_1fr_1fr]",
        className
      )}
    >
      <div className={cn("border-r border-ink pr-3 pt-2", large ? "px-4 py-3" : "pb-1")}>
        <dt className="text-[0.6875rem] leading-none text-graphite">EU</dt>
        <dd
          className={cn(
            "width-extra tabular whitespace-nowrap font-black leading-none",
            large ? (many ? "mt-2 text-4xl" : "mt-1 text-5xl") : many ? "mt-1.5 text-[1.0625rem] sm:text-[1.25rem]" : "mt-0.5 text-[1.75rem]"
          )}
        >
          {eu || "—"}
        </dd>
      </div>
      <div className={cn("border-ink px-3 pt-2", large ? "border-r px-4 py-3" : "sm:border-r")}>
        <dt className="text-[0.6875rem] leading-none text-graphite">Size</dt>
        <dd className={cn("tabular mt-1 whitespace-nowrap font-semibold leading-tight", large ? "text-lg" : "text-sm")}>
          {regional || "—"}
        </dd>
      </div>
      <div className={cn("min-w-0", large ? "px-4 py-3" : "col-span-2 border-t border-ink/20 py-2 sm:col-span-1 sm:border-t-0 sm:pb-0 sm:pl-3")}>
        <dt className="text-[0.6875rem] leading-none text-graphite">Colour</dt>
        <dd
          className={cn(
            "mt-1 flex min-w-0 items-center gap-1.5 font-semibold leading-tight",
            large ? "text-lg" : "text-sm"
          )}
        >
          <span
            aria-hidden="true"
            className="h-3 w-3 shrink-0 rounded-full border border-ink/40"
            style={{ backgroundColor: color?.value }}
          />
          <span className="truncate">{sentenceCase(color?.name) || "—"}</span>
        </dd>
      </div>
    </dl>
  );
};

BoxLabel.propTypes = {
  size: PropTypes.object,
  /** EU sizes in stock; more than one shows a range instead of `size`. */
  sizes: PropTypes.arrayOf(PropTypes.string),
  color: PropTypes.object,
  large: PropTypes.bool,
  className: PropTypes.string,
};

export default BoxLabel;
