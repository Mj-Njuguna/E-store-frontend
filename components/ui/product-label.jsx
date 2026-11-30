"use client";

import PropTypes from "prop-types";

import BoxLabel from "@/components/ui/box-label";
import { useTemplate } from "@/hooks/use-template";
import { euSize, sentenceCase } from "@/lib/format";
import { compareSizes } from "@/lib/templates";
import { cn } from "@/lib/utils";

const Swatch = ({ color }) => (
  <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-full border border-ink/40" style={{ backgroundColor: color?.value }} />
);
Swatch.propTypes = { color: PropTypes.object };

/** "M", or "S–XL" with several sizes. */
const sizeRange = (size, sizes) => {
  if (Array.isArray(sizes) && sizes.length > 1) {
    const sorted = [...sizes].sort(compareSizes);
    return `${sorted[0]}–${sorted[sorted.length - 1]}`;
  }
  return (Array.isArray(sizes) && sizes[0]) || size?.name || euSize(size);
};

/**
 * Clothing's garment tag: a tear-off edge with a punched hole, the size set
 * large in the display face, the colour beside it.
 */
const TagLabel = ({ size, sizes, color, large, className }) => {
  const many = Array.isArray(sizes) && sizes.length > 1;
  return (
    <dl
      className={cn(
        "relative grid grid-cols-[auto_1fr] items-end gap-x-4 border-t border-dashed border-ink/60 pt-3",
        large && "border border-solid border-ink bg-paper px-4 pb-3 pt-4",
        className
      )}
    >
      {/* The tag's punched hole. */}
      <span aria-hidden="true" className={cn("absolute h-2 w-2 rounded-full border border-ink/60 bg-concrete", large ? "right-3 top-3" : "-top-1 right-0")} />
      <div>
        <dt className="text-[0.6875rem] leading-none text-graphite">{many ? `${sizes.length} sizes` : "Size"}</dt>
        <dd className={cn("width-extra tabular mt-1 whitespace-nowrap font-black leading-none", large ? "text-4xl" : "text-2xl")}>
          {sizeRange(size, sizes) || "—"}
        </dd>
      </div>
      <div className="min-w-0">
        <dt className="sr-only">Colour</dt>
        <dd className={cn("flex min-w-0 items-center gap-1.5 font-semibold", large ? "text-lg" : "text-sm")}>
          <Swatch color={color} />
          <span className="truncate">{sentenceCase(color?.name) || "—"}</span>
        </dd>
      </div>
    </dl>
  );
};

/** General: just the colour, and the options when there are several to choose from. */
const PlainLabel = ({ size, sizes, color, large, className }) => {
  const many = Array.isArray(sizes) && sizes.length > 1;
  const single = !many && size?.name && size.name.toLowerCase() !== "one size" ? size.name : "";
  return (
    <dl className={cn("flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-rule pt-2", large && "text-lg", className)}>
      <div className="flex min-w-0 items-center gap-1.5">
        <dt className="sr-only">Colour</dt>
        <dd className="flex min-w-0 items-center gap-1.5 text-sm font-semibold">
          <Swatch color={color} />
          <span className="truncate">{sentenceCase(color?.name) || "—"}</span>
        </dd>
      </div>
      {(many || single) && (
        <div className="text-sm text-graphite">
          <dt className="sr-only">Options</dt>
          <dd>{many ? `${sizes.length} options` : single}</dd>
        </div>
      )}
    </dl>
  );
};

const labelProps = {
  size: PropTypes.object,
  sizes: PropTypes.arrayOf(PropTypes.string),
  color: PropTypes.object,
  large: PropTypes.bool,
  className: PropTypes.string,
};
TagLabel.propTypes = labelProps;
PlainLabel.propTypes = labelProps;

/** The product's label in the shop's style: shoebox, garment tag or plain. */
const ProductLabel = (props) => {
  const { card } = useTemplate();
  if (card === "shoebox") return <BoxLabel {...props} />;
  if (card === "tag") return <TagLabel {...props} />;
  return <PlainLabel {...props} />;
};

ProductLabel.propTypes = labelProps;

export default ProductLabel;
