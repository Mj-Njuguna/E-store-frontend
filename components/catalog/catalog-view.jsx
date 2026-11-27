import Link from "next/link";
import PropTypes from "prop-types";

import ProductCard from "@/components/ui/product-card";
import NoResults from "@/components/ui/no-results";
import { SORTS } from "@/lib/catalog";
import { sentenceCase } from "@/lib/format";
import { cn } from "@/lib/utils";

/** URL for basePath with params changed. Changing a filter or sort resets paging. */
export const catalogHref = (basePath, current, changes) => {
  const next = { ...current, ...changes };
  if (!("page" in changes)) delete next.page;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(next)) {
    if (value !== null && value !== undefined && value !== "") params.set(key, String(value));
  }
  const qs = params.toString();
  return `${basePath}${qs ? `?${qs}` : ""}`;
};

const Chip = ({ href, active, children }) => (
  <Link
    href={href}
    scroll={false}
    aria-current={active ? "true" : undefined}
    className={cn(
      "inline-flex h-10 items-center gap-2 rounded-full border border-ink px-4 text-sm font-semibold transition-colors",
      active ? "bg-ink text-paper" : "bg-paper hover:bg-concrete"
    )}
  >
    {children}
  </Link>
);

Chip.propTypes = { href: PropTypes.string.isRequired, active: PropTypes.bool, children: PropTypes.node };

const FacetRow = ({ label, children }) => (
  <div className="flex flex-wrap items-center gap-2">
    <span className="mr-2 w-16 text-sm font-bold">{label}</span>
    {children}
  </div>
);

FacetRow.propTypes = { label: PropTypes.string.isRequired, children: PropTypes.node };

/**
 * Filters, sort, result count, grid and "Load more" for a catalog query.
 * `current` holds the active URL params (size, color, category, sort, page, q).
 */
const CatalogView = ({ catalog, basePath, current, defaultSort, pageSize, showBrandFacet = false, emptyState }) => {
  const { items, total, facets } = catalog;
  const sort = current.sort || defaultSort;
  const page = Number(current.page) || 1;
  const hasFilters = Boolean(current.size || current.color || (showBrandFacet && current.category));
  const shown = items.length;

  return (
    <>
      <div className="flex flex-col gap-5 border-b border-ink/15 pb-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-4">
          {showBrandFacet && facets.categories.length > 1 && (
            <FacetRow label="Brand">
              {facets.categories.map((c) => (
                <Chip key={c.id} href={catalogHref(basePath, current, { category: current.category === c.id ? null : c.id })} active={current.category === c.id}>
                  <span className="capitalize">{c.name}</span>
                  <span className="tabular text-xs opacity-70">{c.count}</span>
                </Chip>
              ))}
            </FacetRow>
          )}
          {facets.sizes.length > 0 && (
            <FacetRow label="EU size">
              {facets.sizes.map((s) => (
                <Chip key={s} href={catalogHref(basePath, current, { size: current.size === s ? null : s })} active={current.size === s}>
                  <span className="tabular">{s}</span>
                </Chip>
              ))}
            </FacetRow>
          )}
          {facets.colors.length > 0 && (
            <FacetRow label="Colour">
              {facets.colors.map((c) => (
                <Chip key={c.id} href={catalogHref(basePath, current, { color: current.color === c.id ? null : c.id })} active={current.color === c.id}>
                  <span aria-hidden="true" className="h-3.5 w-3.5 rounded-full border border-ink/40" style={{ backgroundColor: c.value }} />
                  {sentenceCase(c.name)}
                </Chip>
              ))}
            </FacetRow>
          )}
        </div>

        <nav aria-label="Sort" className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm lg:max-w-md lg:justify-end">
          <span className="font-bold">Sort</span>
          {SORTS.map((option) => (
            <Link
              key={option.value}
              href={catalogHref(basePath, current, { sort: option.value === defaultSort ? null : option.value })}
              scroll={false}
              aria-current={sort === option.value ? "true" : undefined}
              className={cn(
                "underline-offset-4",
                sort === option.value ? "font-bold underline decoration-2" : "text-graphite hover:text-ink hover:underline"
              )}
            >
              {option.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="flex items-center justify-between py-5 text-sm">
        <p className="tabular text-graphite" aria-live="polite">
          {total === 0 ? "No pairs" : `Showing ${shown} of ${total} ${total === 1 ? "pair" : "pairs"}`}
        </p>
        {hasFilters && (
          <Link href={catalogHref(basePath, current, { size: null, color: null, ...(showBrandFacet ? { category: null } : {}) })} scroll={false} className="font-semibold underline underline-offset-4">
            Clear filters
          </Link>
        )}
      </div>

      {items.length === 0 ? (
        emptyState ?? (
          <NoResults
            bare
            title="No pairs match those filters."
            body="Try another size or colour, or clear the filters."
            actionHref={catalogHref(basePath, current, { size: null, color: null })}
            actionLabel="Clear filters"
          />
        )
      ) : (
        <>
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
            {items.map((item, i) => (
              <li key={item.id}>
                <ProductCard data={item} priority={i < 4} />
              </li>
            ))}
          </ul>
          {shown < total && (
            <div className="mt-10 flex flex-col items-center gap-3">
              <p className="tabular text-sm text-graphite">{shown} of {total} shown</p>
              <Link
                href={catalogHref(basePath, current, { page: page + 1 })}
                scroll={false}
                className="border border-ink bg-paper px-8 py-3.5 font-bold hover:bg-ink hover:text-paper"
              >
                Load {Math.min(pageSize, total - shown)} more
              </Link>
            </div>
          )}
        </>
      )}
    </>
  );
};

CatalogView.propTypes = {
  catalog: PropTypes.shape({
    items: PropTypes.array.isRequired,
    total: PropTypes.number.isRequired,
    facets: PropTypes.object.isRequired,
  }).isRequired,
  basePath: PropTypes.string.isRequired,
  current: PropTypes.object.isRequired,
  defaultSort: PropTypes.string.isRequired,
  pageSize: PropTypes.number.isRequired,
  showBrandFacet: PropTypes.bool,
  emptyState: PropTypes.node,
};

export default CatalogView;
