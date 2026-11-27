import PropTypes from "prop-types";
import { cn } from "@/lib/utils";

/**
 * Page-width wrapper with the site's side gutters.
 */
const Container = ({ children, className }) => {
  return (
    <div className={cn("mx-auto w-full max-w-page px-4 sm:px-6 lg:px-10", className)}>
      {children}
    </div>
  );
};

Container.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
};

export default Container;
