import Link from "next/link";
import PropTypes from "prop-types";

import Container from "@/components/ui/container";

/**
 * Empty state: says what's missing and what to do next.
 */
const NoResults = ({
  title = "Nothing matches.",
  body = "Try another size or colour, or clear the filters.",
  actionHref = "/",
  actionLabel = "Shop everything",
  bare = false,
}) => {
  const content = (
    <div className="border border-dashed border-ink px-6 py-14">
      <p className="width-wide text-display-md font-black">{title}</p>
      <p className="mt-3 max-w-md text-graphite">{body}</p>
      {actionHref && (
        <Link
          href={actionHref}
          className="mt-6 inline-flex border border-ink bg-paper px-5 py-3 font-bold hover:bg-ink hover:text-paper"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );

  return bare ? content : <Container className="py-16">{content}</Container>;
};

NoResults.propTypes = {
  title: PropTypes.string,
  body: PropTypes.string,
  actionHref: PropTypes.string,
  actionLabel: PropTypes.string,
  bare: PropTypes.bool,
};

export default NoResults;
