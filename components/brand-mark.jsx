import Image from "next/image";
import PropTypes from "prop-types";

import { cn } from "@/lib/utils";

/**
 * The store's logo if the admin uploaded one, otherwise its name set wide.
 */
const BrandMark = ({ store, className, inverted = false }) => {
  if (store.logoUrl) {
    return (
      <span className={cn("relative block h-8 w-32", className)}>
        <Image
          src={store.logoUrl}
          alt={store.name}
          fill
          sizes="128px"
          priority
          className={cn("object-contain object-left", inverted && "brightness-0 invert")}
        />
      </span>
    );
  }
  return <span className={cn("width-extra font-black tracking-tight", className)}>{store.name}</span>;
};

BrandMark.propTypes = {
  store: PropTypes.shape({ name: PropTypes.string, logoUrl: PropTypes.string }).isRequired,
  className: PropTypes.string,
  inverted: PropTypes.bool,
};

export default BrandMark;
