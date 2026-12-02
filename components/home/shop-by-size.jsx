"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LayoutGroup, LazyMotion, m, useReducedMotion } from "framer-motion";
import PropTypes from "prop-types";

import Container from "@/components/ui/container";
import ProductCard from "@/components/ui/product-card";
import useMySize, { useSavedSize } from "@/hooks/use-my-size";
import { useWords } from "@/hooks/use-template";
import { cn } from "@/lib/utils";

// Only the small `m` components ship with the page; the layout-animation code loads afterwards.
const loadMotionFeatures = () => import("./motion-features").then((mod) => mod.default);

/**
 * Home hero + grid. The in-stock sizes (EU for shoes, S–XL for clothes) are the headline; each is a link
 * (/?size=38) so the server filters and pages the catalog. The chosen size is
 * remembered and re-applied on the next visit.
 */
const ShopBySize = ({ hero, items, total, sizes, selected, page, pageSize }) => {
  const router = useRouter();
  const storedSize = useSavedSize();
  const setSize = useMySize((state) => state.setSize);
  const clearSize = useMySize((state) => state.clearSize);
  const reduceMotion = useReducedMotion();
  const w = useWords();
  // A "One size" shop, or one with a single size, has nothing to pick here.
  const showSizes = !w.simple && sizes.length > 1;

  // Re-apply a remembered size when arriving without one in the URL.
  useEffect(() => {
    if (!selected && storedSize && sizes.includes(storedSize)) {
      router.replace(`/?size=${encodeURIComponent(storedSize)}`, { scroll: false });
    }
  }, [selected, storedSize, sizes, router]);

  // Keep the remembered size in step with the URL (e.g. a shared /?size=38 link).
  useEffect(() => {
    if (selected && selected !== storedSize) setSize(selected);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  const transition = reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 38 };
  const moreHref = `/?${new URLSearchParams({ ...(selected ? { size: selected } : {}), page: String(page + 1) })}`;

  return (
    <>
      <section aria-labelledby="hero-title" className="border-b border-ink">
        <Container className="pb-10 pt-12 sm:pt-16">
          <h1 id="hero-title" className="width-extra max-w-4xl text-display-lg font-black">
            {hero.title}
          </h1>
          {hero.text && <p className="mt-4 max-w-xl text-lg text-graphite">{hero.text}</p>}

          {showSizes && (
          <nav aria-label={`Shop by ${w.sizeLabel}`} className="mt-10 flex flex-wrap items-end gap-x-2 gap-y-3 sm:gap-x-4">
            {sizes.map((size) => {
              const isSelected = size === selected;
              return (
                <Link
                  key={size}
                  href={isSelected ? "/" : `/?size=${encodeURIComponent(size)}`}
                  scroll={false}
                  onClick={() => (isSelected ? clearSize() : setSize(size))}
                  aria-current={isSelected ? "true" : undefined}
                  aria-label={isSelected ? `${w.size(size)}, selected. Show all sizes` : w.size(size)}
                  className={cn(
                    "width-extra tabular border border-transparent px-2 text-display-xl font-black leading-none transition-colors",
                    isSelected
                      ? "border-ink bg-box text-on-box"
                      : "text-transparent [-webkit-text-stroke:2px_rgb(var(--c-ink))] hover:bg-paper hover:text-ink hover:[-webkit-text-stroke:0]"
                  )}
                >
                  {size}
                </Link>
              );
            })}
          </nav>
          )}

          <p className="mt-6 text-[0.9375rem]" aria-live="polite">
            {selected ? (
              <>
                <span className="font-bold">
                  {w.count(total)} {total === 1 ? "fits" : "fit"} {w.size(selected)}.
                </span>{" "}
                <Link href="/" scroll={false} onClick={clearSize} className="underline underline-offset-4 hover:text-graphite">
                  Show all sizes
                </Link>
              </>
            ) : (
              <span className="text-graphite">
                {w.count(total)} for sale.{showSizes && " Pick your size to see the ones that fit."}
              </span>
            )}
          </p>
        </Container>
      </section>

      <Container className="pt-10">
        <LazyMotion features={loadMotionFeatures} strict>
          <LayoutGroup>
            <m.ul layout className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
              {items.map((product, index) => (
                <m.li key={product.id} layout transition={transition}>
                  <ProductCard data={product} priority={index < 4} fetchPriority={index < 2 ? "high" : undefined} />
                </m.li>
              ))}
            </m.ul>
          </LayoutGroup>
        </LazyMotion>

        {items.length < total && (
          <div className="mt-10 flex flex-col items-center gap-3">
            <p className="tabular text-sm text-graphite">{items.length} of {total} shown</p>
            <Link href={moreHref} scroll={false} className="border border-ink bg-paper px-8 py-3.5 font-bold hover:bg-ink hover:text-paper">
              Load {Math.min(pageSize, total - items.length)} more
            </Link>
          </div>
        )}
      </Container>
    </>
  );
};

ShopBySize.propTypes = {
  hero: PropTypes.shape({ title: PropTypes.string, text: PropTypes.string }).isRequired,
  items: PropTypes.array.isRequired,
  total: PropTypes.number.isRequired,
  sizes: PropTypes.arrayOf(PropTypes.string).isRequired,
  selected: PropTypes.string,
  page: PropTypes.number.isRequired,
  pageSize: PropTypes.number.isRequired,
};

export default ShopBySize;
