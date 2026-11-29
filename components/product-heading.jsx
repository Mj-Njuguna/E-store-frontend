import PropTypes from "prop-types";

import { formatKES } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ProductPropType } from "@/types";

/**
 * Brand, name and price. Sits above the photos on phones (as on Nike's product
 * pages) and beside them, above the details, on desktop.
 */
const ProductHeading = ({ data, className }) => (
  <div className={className}>
    <p className="font-semibold capitalize text-graphite">{data.category?.name}</p>
    <div className="mt-1 flex items-baseline justify-between gap-4 lg:mt-2 lg:block">
      <h1 className="product-name width-extra text-4xl font-black leading-none tracking-tight lg:text-display-md">{data.name}</h1>
      <p className={cn("width-wide tabular shrink-0 text-xl font-black lg:mt-4 lg:text-3xl")}>
        {/* Sizes can have their own price: show the range's start. */}
        {data.priceMax > data.priceMin ? (
          <>
            <span className="text-base font-semibold text-graphite lg:text-xl">From </span>
            {formatKES(data.priceMin)}
          </>
        ) : (
          formatKES(data.priceMin ?? data.price)
        )}
      </p>
    </div>
  </div>
);

ProductHeading.propTypes = {
  data: ProductPropType.isRequired,
  className: PropTypes.string,
};

export default ProductHeading;
