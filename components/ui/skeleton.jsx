import PropTypes from "prop-types";
import { cn } from "@/lib/utils";

/**
 * Placeholder block shown while content loads. Still for reduced motion.
 */
const Skeleton = ({ className, ...props }) => {
  return <div aria-hidden="true" className={cn("bg-ink/10 motion-safe:animate-pulse", className)} {...props} />;
};

Skeleton.propTypes = {
  className: PropTypes.string,
};

/** A grid of card-shaped placeholders matching ProductCard. */
export const GridSkeleton = ({ count = 8 }) => (
  <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="border border-ink/20 bg-paper">
        <Skeleton className="aspect-square" />
        <div className="space-y-2 p-3">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-8 w-full" />
        </div>
      </div>
    ))}
  </div>
);

GridSkeleton.propTypes = {
  count: PropTypes.number,
};

/**
 * Catalog page (brand, Male/Female/Kids, search) while loading: the same
 * toolbar, filter sidebar and three-up grid the page settles into.
 */
export const CatalogSkeleton = ({ banner = false, label = "Loading pairs" }) => (
  <div className="mx-auto w-full max-w-page px-4 sm:px-6 lg:px-10">
    <span role="status" className="sr-only">{label}</span>
    {banner && <Skeleton className="mt-6 aspect-[16/9] w-full sm:aspect-[3/1]" />}
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/20 py-4 pt-6">
      <div className="flex items-baseline gap-3">
        <Skeleton className="h-8 w-40 sm:h-9" />
        <Skeleton className="h-4 w-14" />
      </div>
      <div className="flex gap-3">
        <Skeleton className="hidden h-11 w-28 lg:block" />
        <Skeleton className="h-11 w-24 lg:hidden" />
        <Skeleton className="h-11 w-44" />
      </div>
    </div>
    <div className="flex items-start gap-10 pt-6">
      <div className="hidden w-64 shrink-0 space-y-8 lg:block">
        {[2, 4, 5].map((n, g) => (
          <div key={g} className="space-y-3">
            <Skeleton className="h-5 w-24" />
            {g === 1 ? (
              <div className="grid grid-cols-4 gap-2">
                {Array.from({ length: n }).map((_, i) => <Skeleton key={i} className="h-11" />)}
              </div>
            ) : (
              Array.from({ length: n }).map((_, i) => <Skeleton key={i} className={cn("h-5", i % 2 ? "w-3/5" : "w-4/5")} />)
            )}
          </div>
        ))}
      </div>
      <div className="grid flex-1 grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="border border-ink/20 bg-paper">
            <Skeleton className="aspect-square" />
            <div className="space-y-3 p-3">
              <div className="flex justify-between gap-3">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-12" />
              </div>
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

CatalogSkeleton.propTypes = {
  banner: PropTypes.bool,
  label: PropTypes.string,
};

export default Skeleton;
