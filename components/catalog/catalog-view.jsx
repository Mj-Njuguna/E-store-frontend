import { Fragment } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import PropTypes from "prop-types";

import CatalogShell from "@/components/catalog/catalog-shell";
import ProductCard from "@/components/ui/product-card";
import NoResults from "@/components/ui/no-results";
import { FilterSidebar, MobileFilters, SortSelect } from "@/components/catalog/filter-controls";
import { catalogHref, toggleListValue } from "@/lib/catalog-href";
import { activeFilterCount, listParam } from "@/lib/catalog-params";
import { formatKES, sentenceCase } from "@/lib/format";
import { genderLabel } from "@/lib/gender";
import { FALLBACK_TEMPLATE, wordsOf } from "@/lib/templates";

/** Removable pills for every active filter value. */
const ActiveFilters = ({ facets, current, basePath, hidden, w }) => {
  const pills = [];
  if (!hidden.includes("gender")) {
    for (const value of listParam(current.gender)) {
      pills.push({ key: `g-${value}`, label: genderLabel(value), href: catalogHref(basePath, current, { gender: toggleListValue(current.gender, value) }) });
    }
  }
  if (!hidden.includes("category")) {
    for (const id of listParam(current.category)) {
      const name = facets.categories.find((c) => c.id === id)?.name ?? w.Group;
      pills.push({ key: `c-${id}`, label: <span className="capitalize">{name}</span>, href: catalogHref(basePath, current, { category: toggleListValue(current.category, id) }) });
    }
  }
  for (const value of listParam(current.size)) {
    pills.push({ key: `s-${value}`, label: w.size(value), href: catalogHref(basePath, current, { size: toggleListValue(current.size, value) }) });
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
          className="inline-flex h-9 items-center gap-2 rounded-full border border-ink bg-ink pl-3 pr-2 text-sm font-semibold text-paper hover:bg-box hover:text-on-box"
        >
          {pill.label}
          <X size={14} aria-hidden="true" />
          <span className="sr-only">Remove filter</span>
        </Link>
      ))}
      <Link
        href={catalogHref(basePath, current, { gender: hidden.includes("gender") ? current.gender : null, category: hidden.includes("category") ? current.category : null, size: null, color: null, minPrice: null, maxPrice: null })}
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
  w: PropTypes.object.isRequired,
};

/**
 * Filterable catalog: sticky toolbar (heading, count, Hide filters, sort), filter
 * sidebar (drawer on phones), active filter pills, grid and "Load more".
 * `current` holds the active URL params; `fixed` are params implied by the page
 * (e.g. the brand on a brand page) that the filters must keep.
 */
const CatalogView = ({ catalog, heading, basePath, current, fixed = {}, defaultSort, pageSize, hidden = [], emptyState, template = FALLBACK_TEMPLATE }) => {
  const { items, total, facets } = catalog;
  const w = wordsOf(template);
  const page = Number(current.page) || 1;
  const shown = items.length;
  const activeCount = activeFilterCount(current, hidden);

  return (
    <CatalogShell
      heading={heading}
      count={total}
      sidebar={<FilterSidebar key="sidebar" facets={facets} current={current} basePath={basePath} hidden={hidden} />}
      mobileFilters={
        <MobileFilters
          key="mobile-filters"
          facets={facets}
          current={current}
          basePath={basePath}
          hidden={hidden}
          fixed={fixed}
          activeCount={activeCount}
          total={total}
        />
      }
      sort={<SortSelect key="sort" current={current} basePath={basePath} defaultSort={defaultSort} />}
    >
      <ActiveFilters key="active-filters" facets={facets} current={current} basePath={basePath} hidden={hidden} w={w} />

      {/* Keyed: children made here and passed to the client CatalogShell are checked as a list. */}
      <Fragment key="results">
      {items.length === 0 ? (
        emptyState ?? (
          <NoResults
            bare
            title={`No ${w.items} match those filters.`}
            body={`Remove a filter or widen the price range to see more ${w.items}.`}
            actionHref={catalogHref(basePath, current, { size: null, color: null, minPrice: null, maxPrice: null, ...(hidden.includes("category") ? {} : { category: null }), ...(hidden.includes("gender") ? {} : { gender: null }) })}
            actionLabel="Clear all filters"
          />
        )
      ) : (
        <>
          {/* Filters hidden: the grid gets the full width, so 4 across on wide screens, as on the home page. */}
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:group-data-[filters=hidden]/catalog:grid-cols-4">
            {items.map((item, i) => (
              <li key={item.id}>
                <ProductCard data={item} priority={i < 3} fetchPriority={i < 2 ? "high" : undefined} />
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
      </Fragment>
    </CatalogShell>
  );
};

CatalogView.propTypes = {
  template: PropTypes.object,
  catalog: PropTypes.shape({
    items: PropTypes.array.isRequired,
    total: PropTypes.number.isRequired,
    facets: PropTypes.object.isRequired,
  }).isRequired,
  heading: PropTypes.node,
  basePath: PropTypes.string.isRequired,
  current: PropTypes.object.isRequired,
  fixed: PropTypes.object,
  defaultSort: PropTypes.string.isRequired,
  pageSize: PropTypes.number.isRequired,
  hidden: PropTypes.arrayOf(PropTypes.string),
  emptyState: PropTypes.node,
};

export default CatalogView;
