import PropTypes from "prop-types";
import { cn } from "@/lib/utils";

/**
 * Placeholder block shown while content loads.
 */
const Skeleton = ({ className, ...props }) => {
  return <div className={cn("animate-pulse bg-ink/10", className)} {...props} />;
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

export default Skeleton;
