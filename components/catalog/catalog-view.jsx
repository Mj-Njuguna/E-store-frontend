import Link from "next/link";
import { X } from "lucide-react";
import PropTypes from "prop-types";

import ProductCard from "@/components/ui/product-card";
import NoResults from "@/components/ui/no-results";
import { FilterSidebar, MobileFilters, SortSelect } from "@/components/catalog/filter-controls";
import { catalogHref, toggleListValue } from "@/lib/catalog-href";
import { activeFilterCount, listParam } from "@/lib/catalog-params";
import { formatKES, sentenceCase } from "@/lib/format";

export { catalogHref };

/** Removable pills for every active filter value. */
const ActiveFilters = ({ facets, current, basePath, hidden }) => {
  const pills = [];
  if (!hidden.includes("category")) {
    for (const id of listParam(current.category)) {
      const name = facets.categories.find((c) => c.id === id)?.name ?? "Brand";
      pills.push({ key: `c-${id}`, label: <span className="capitalize">{name}</span>, href: catalogHref(basePath, current, { category: toggleListValue(current.category, id) }) });
    }
  }
  for (const value of listParam(current.size)) {
    pills.push({ key: `s-${value}`, label: `EU ${value}`, href: catalogHref(basePath, current, { size: toggleListValue(current.size, value) }) });
  }
  for (const id of listParam(current.color)) {
    const color = facets.colors.find((c) => c.id === id);
    pills.push({
      key: `k-${id}`,
      label: (
        <>
          <span aria-hidden="true" className="h-3 w-3 rounded-full border border-ink/40" style={{ backgroundColor: color?.value }} />
          {sentenceCase(color?.name ?? "Colour")}
        </>
      ),
      href: catalogHref(basePath, current, { color: toggleListValue(current.color, id) }),
    });
  }
  if (current.minPrice || current.maxPrice) {
    const label = current.minPrice && current.maxPrice
      ? `${formatKES(current.minPrice)} to ${formatKES(current.maxPrice)}`
      : current.minPrice ? `From ${formatKES(current.minPrice)}` : `Up to ${formatKES(current.maxPrice)}`;
    pills.push({ key: "price", label, href: catalogHref(basePath, current, { minPrice: null, maxPrice: null }) });
  }

  if (pills.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 pb-5">
      {pills.map((pill) => (
        <Link
          key={pill.key}
          href={pill.href}
          scroll={false}
          className="inline-flex h-9 items-center gap-2 rounded-full border border-ink bg-ink pl-3 pr-2 text-sm font-semibold text-paper hover:bg-box hover:text-ink"
        >
          {pill.label}
          <X size={14} aria-hidden="true" />
          <span className="sr-only">Remove filter</span>
        </Link>
      ))}
      <Link
        href={catalogHref(basePath, current, { category: hidden.includes("category") ? current.category : null, size: null, color: null, minPrice: null, maxPrice: null })}
        scroll={false}
        className="ml-1 text-sm font-semibold underline underline-offset-4"
      >
        Clear all
      </Link>
    </div>
  );
};

ActiveFilters.propTypes = {
  facets: PropTypes.object.isRequired,
  current: PropTypes.object.isRequired,
  basePath: PropTypes.string.isRequired,
  hidden: PropTypes.arrayOf(PropTypes.string).isRequired,
};

/**
 * Filterable catalog: sticky filter sidebar (drawer on phones), result count,
 * sort, active filter pills, grid and "Load more".
 * `current` holds the active URL params; `fixed` are params implied by the page
 * (e.g. the brand on a brand page) that the filters must keep.
 */
const CatalogView = ({ catalog, basePath, current, fixed = {}, defaultSort, pageSize, hidden = [], emptyState }) => {
  const { items, total, facets } = catalog;
  const page = Number(current.page) || 1;
  const shown = items.length;
  const activeCount = activeFilterCount(current, hidden);

  return (
    <div className="grid gap-8 lg:grid-cols-[16rem_1fr] lg:gap-10">
      <aside aria-label="Filters" className="hidden lg:block">
        <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto border-t border-ink pr-2">
          <FilterSidebar facets={facets} current={current} basePath={basePath} hidden={hidden} />
        </div>
      </aside>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink pb-5 pt-4">
          <p className="tabular font-semibold" aria-live="polite">
            {total} {total === 1 ? "pair" : "pairs"}
          </p>
          <div className="flex items-center gap-3">
            <MobileFilters
              facets={facets}
              current={current}
              basePath={basePath}
              hidden={hidden}
              fixed={fixed}
              activeCount={activeCount}
              total={total}
            />
            <SortSelect current={current} basePath={basePath} defaultSort={defaultSort} />
          </div>
        </div>

        <ActiveFilters facets={facets} current={current} basePath={basePath} hidden={hidden} />

        {items.length === 0 ? (
          emptyState ?? (
            <NoResults
              bare
              title="No pairs match those filters."
              body="Remove a filter or widen the price range to see more pairs."
              actionHref={catalogHref(basePath, current, { size: null, color: null, minPrice: null, maxPrice: null, ...(hidden.includes("category") ? {} : { category: null }) })}
              actionLabel="Clear all filters"
            />
          )
        ) : (
          <>
            <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
              {items.map((item, i) => (
                <li key={item.id}>
                  <ProductCard data={item} priority={i < 3} />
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
      </div>
    </div>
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
  fixed: PropTypes.object,
  defaultSort: PropTypes.string.isRequired,
  pageSize: PropTypes.number.isRequired,
  hidden: PropTypes.arrayOf(PropTypes.string),
  emptyState: PropTypes.node,
};

export default CatalogView;
