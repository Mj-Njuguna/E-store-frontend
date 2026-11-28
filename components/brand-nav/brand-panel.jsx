import Image from "next/image";
import Link from "next/link";
import PropTypes from "prop-types";

import { euSize, formatKES } from "@/lib/format";
import { cn } from "@/lib/utils";

export const pairs = (n) => `${n} ${n === 1 ? "pair" : "pairs"}`;

/** EU sizes this brand has pairs in, each a link to the brand page filtered to it. */
export const BrandSizes = ({ brand, onNavigate, className }) => {
  const sizes = brand.sizes.filter((s) => s.count > 0);
  if (sizes.length === 0) return null;
  return (
    <div className={className}>
      <p className="text-sm font-bold">Your EU size</p>
      <ul className="mt-2 grid grid-cols-4 gap-2">
        {sizes.map((s) => (
          <li key={s.value}>
            <Link
              href={`/category/${brand.id}?size=${encodeURIComponent(s.value)}`}
              onClick={onNavigate}
              aria-label={`${brand.name} in EU ${s.value}, ${pairs(s.count)}`}
              className="flex h-12 flex-col items-center justify-center border border-ink bg-paper transition-colors hover:bg-ink hover:text-paper focus-visible:bg-ink focus-visible:text-paper"
            >
              <span className="width-wide tabular text-[1.0625rem] font-black leading-none">{s.value}</span>
              <span className="mt-0.5 text-[0.6875rem] opacity-70">{pairs(s.count)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

/** The brand's newest pairs as small photo cards. `layout`: "grid" (desktop) or "row" (phone, scrolls sideways). */
export const BrandNewest = ({ brand, onNavigate, layout = "grid", className }) => {
  if (brand.newest.length === 0) return null;
  return (
    <div className={className}>
      <p className="text-sm font-bold">Newest in</p>
      <ul
        className={cn(
          "mt-2",
          layout === "grid" ? "grid grid-cols-4 gap-4" : "-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-1"
        )}
      >
        {brand.newest.map((p) => (
          <li key={p.id} className={cn(layout === "row" && "w-36 shrink-0 snap-start")}>
            <Link href={`/product/${p.id}`} onClick={onNavigate} className="group block">
              <span className="relative block aspect-square overflow-hidden bg-[#ECEEEE]">
                <Image
                  src={p.images?.[0]?.url || "/image.png"}
                  alt=""
                  fill
                  sizes={layout === "grid" ? "200px" : "144px"}
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              </span>
              <span className="product-name mt-2 block truncate text-sm font-bold group-hover:underline">{p.name}</span>
              <span className="mt-0.5 flex justify-between gap-2 text-[0.8125rem] text-graphite">
                <span className="tabular">EU {euSize(p.size)}</span>
                <span className="tabular">{formatKES(p.price)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export const ShopAllLink = ({ brand, onNavigate, className }) => (
  <Link
    href={`/category/${brand.id}`}
    onClick={onNavigate}
    className={cn(
      "flex h-12 items-center justify-center border border-ink bg-box px-4 text-[0.9375rem] font-extrabold text-ink transition-colors hover:bg-ink hover:text-paper",
      className
    )}
  >
    {brand.total > 1 ? (
      <span>Shop all {brand.total} <span className="capitalize">{brand.name}</span> pairs</span>
    ) : brand.total === 1 ? (
      <span>Shop the <span className="capitalize">{brand.name}</span> pair</span>
    ) : (
      <span>Shop <span className="capitalize">{brand.name}</span></span>
    )}
  </Link>
);

export const BrandShape = PropTypes.shape({
  id: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  total: PropTypes.number.isRequired,
  sizes: PropTypes.arrayOf(PropTypes.shape({ value: PropTypes.string, count: PropTypes.number })).isRequired,
  newest: PropTypes.array.isRequired,
});

const sectionProps = { brand: BrandShape.isRequired, onNavigate: PropTypes.func, className: PropTypes.string };
BrandSizes.propTypes = sectionProps;
BrandNewest.propTypes = { ...sectionProps, layout: PropTypes.oneOf(["grid", "row"]) };
ShopAllLink.propTypes = sectionProps;
