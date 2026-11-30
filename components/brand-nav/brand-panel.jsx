"use client";

import Image from "next/image";
import Link from "next/link";
import PropTypes from "prop-types";

import useBrandDetails from "@/hooks/use-brand-details";
import { useWords } from "@/hooks/use-template";
import { formatKES } from "@/lib/format";
import { cn } from "@/lib/utils";
import { sizeSummary } from "@/lib/variants";

export const BrandShape = PropTypes.shape({
  id: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  total: PropTypes.number.isRequired,
});

/** A-Z, brands with pairs first; brands with none sink to the end. */
export const sortBrands = (brands) =>
  [...brands].sort((a, b) => (a.total > 0) !== (b.total > 0) ? (a.total > 0 ? -1 : 1) : a.name.localeCompare(b.name));

/** Brand name filter, shown once the list gets long. */
export const BRAND_FILTER_FROM = 12;

const Sizes = ({ brand, sizes, onNavigate, w }) =>
  sizes.length > 0 && !w.simple && (
    <div>
      <p className="text-sm font-bold">Your {w.shoe ? "EU size" : "size"}</p>
      <ul className="mt-2 grid grid-cols-4 gap-2">
        {sizes.map((s) => (
          <li key={s.value}>
            <Link
              href={`/category/${brand.id}?size=${encodeURIComponent(s.value)}`}
              onClick={onNavigate}
              aria-label={`${brand.name} in ${w.size(s.value)}, ${w.count(s.count)}`}
              className="flex h-12 flex-col items-center justify-center border border-ink bg-paper transition-colors hover:bg-ink hover:text-paper focus-visible:bg-ink focus-visible:text-paper"
            >
              <span className="width-wide tabular text-[1.0625rem] font-black leading-none">{s.value}</span>
              <span className="mt-0.5 text-[0.6875rem] opacity-70">{w.count(s.count)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );

const Newest = ({ newest, onNavigate, layout, w }) =>
  newest.length > 0 && (
    <div>
      <p className="text-sm font-bold">Newest in</p>
      <ul className={cn("mt-2", layout === "row" ? "-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-1" : "grid grid-cols-4 gap-4")}>
        {newest.map((p) => (
          <li key={p.id} className={cn(layout === "row" && "w-36 shrink-0 snap-start")}>
            <Link href={`/product/${p.id}`} onClick={onNavigate} className="group block">
              <span className="relative block aspect-square overflow-hidden bg-[#ECEEEE]">
                <Image
                  src={p.images?.[0]?.url || "/image.png"}
                  alt=""
                  fill
                  sizes={layout === "row" ? "144px" : "200px"}
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              </span>
              <span className="product-name mt-2 block truncate text-sm font-bold group-hover:underline">{p.name}</span>
              <span className="mt-0.5 flex justify-between gap-2 text-[0.8125rem] text-graphite">
                <span className="tabular">{w.simple ? "" : sizeSummary(p, w.shoe)}</span>
                <span className="tabular">{formatKES(p.priceMin ?? p.price)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );

export const ShopAllLink = ({ brand, onNavigate, className }) => {
  const w = useWords();
  return (
  <Link
    href={`/category/${brand.id}`}
    onClick={onNavigate}
    className={cn(
      "flex h-12 items-center justify-center border border-ink bg-box px-4 text-[0.9375rem] font-extrabold text-on-box transition-colors hover:bg-ink hover:text-paper",
      className
    )}
  >
    {brand.total > 1 ? (
      <span>Shop all {brand.total} <span className="capitalize">{brand.name}</span> {w.items}</span>
    ) : brand.total === 1 ? (
      <span>Shop the <span className="capitalize">{brand.name}</span> {w.item}</span>
    ) : (
      <span>Shop <span className="capitalize">{brand.name}</span></span>
    )}
  </Link>
  );
};

const Skeleton = ({ layout }) => (
  <div aria-hidden="true" className="animate-pulse motion-reduce:animate-none">
    <div className="h-4 w-24 bg-ink/10" />
    <div className={cn("mt-2 gap-4", layout === "row" ? "flex" : "grid grid-cols-4")}>
      {Array.from({ length: layout === "row" ? 2 : 4 }, (_, i) => (
        <div key={i} className={cn("aspect-square bg-ink/10", layout === "row" && "w-36")} />
      ))}
    </div>
  </div>
);

const Empty = ({ brand, onNavigate, w }) => (
  <p className="text-graphite">
    No <span className="capitalize">{brand.name}</span> {w.items} right now.{" "}
    <Link href="/" onClick={onNavigate} className="font-bold text-ink underline">
      {w.simple ? `Shop every ${w.group}` : `Shop every ${w.group} by size`}
    </Link>
  </p>
);

/**
 * Everything a brand menu shows for one brand, fetched when first shown.
 * layout:
 *  "wide"    desktop, few brands: name, sizes and Shop all on the left, newest pairs on the right
 *  "compact" desktop, many brands: the right-hand side of the A-Z panel
 *  "row"     phone: stacked, newest pairs scroll sideways
 */
export const BrandPreview = ({ brand, layout, onNavigate }) => {
  const { status, data } = useBrandDetails(brand.total > 0 ? brand.id : null);
  const w = useWords();
  const ready = status === "ready" && data;
  const body = (
    <div aria-live="polite" aria-busy={status === "loading"}>
      {brand.total === 0 ? (
        <Empty brand={brand} onNavigate={onNavigate} w={w} />
      ) : ready ? (
        <Newest newest={data.newest} onNavigate={onNavigate} layout={layout} w={w} />
      ) : status === "error" ? (
        <p className="text-graphite">{w.Items} didn&apos;t load. Open the {w.group} page to see them.</p>
      ) : (
        <Skeleton layout={layout} />
      )}
    </div>
  );
  const sizes = ready && <Sizes brand={brand} sizes={data.sizes} onNavigate={onNavigate} w={w} />;

  if (layout === "wide") {
    return (
      <div className="grid grid-cols-[19rem_1fr]">
        <div className="flex flex-col gap-6 border-r border-ink/20 py-8 pr-10">
          <div>
            <p className="width-extra text-[3rem] font-black capitalize leading-[0.95] tracking-tight">{brand.name}</p>
            <p className="mt-2 text-graphite">{brand.total > 0 ? (w.shoe ? `${w.count(brand.total)}, each one of a kind` : w.count(brand.total)) : "None in stock"}</p>
          </div>
          {sizes}
          <ShopAllLink brand={brand} onNavigate={onNavigate} className="mt-auto" />
        </div>
        <div className="py-8 pl-10">{body}</div>
      </div>
    );
  }

  if (layout === "compact") {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="width-extra truncate text-[2.5rem] font-black capitalize leading-[0.95] tracking-tight">{brand.name}</p>
            <p className="mt-1.5 text-graphite">{brand.total > 0 ? w.count(brand.total) : "None in stock"}</p>
          </div>
          <ShopAllLink brand={brand} onNavigate={onNavigate} className="w-auto" />
        </div>
        {sizes && <div className="max-w-sm">{sizes}</div>}
        {body}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {sizes}
      {body}
      <ShopAllLink brand={brand} onNavigate={onNavigate} />
    </div>
  );
};

const nav = { onNavigate: PropTypes.func };
Sizes.propTypes = { brand: BrandShape.isRequired, sizes: PropTypes.array.isRequired, w: PropTypes.object.isRequired, ...nav };
Newest.propTypes = { newest: PropTypes.array.isRequired, layout: PropTypes.string, w: PropTypes.object.isRequired, ...nav };
ShopAllLink.propTypes = { brand: BrandShape.isRequired, className: PropTypes.string, ...nav };
Skeleton.propTypes = { layout: PropTypes.string };
Empty.propTypes = { brand: BrandShape.isRequired, w: PropTypes.object.isRequired, ...nav };
BrandPreview.propTypes = { brand: BrandShape.isRequired, layout: PropTypes.oneOf(["wide", "compact", "row"]).isRequired, ...nav };
