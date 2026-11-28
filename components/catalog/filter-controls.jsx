"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { SlidersHorizontal, X } from "lucide-react";
import qs from "query-string";
import PropTypes from "prop-types";

import FilterGroups from "@/components/catalog/filter-groups";
import { SORTS } from "@/lib/catalog";
import { catalogHref, toggleListValue } from "@/lib/catalog-href";
import { listParam } from "@/lib/catalog-params";
import { cn } from "@/lib/utils";

const API = process.env.NEXT_PUBLIC_API_URL;

const toSelection = (params) => ({
  category: listParam(params.category),
  size: listParam(params.size),
  color: listParam(params.color),
  minPrice: params.minPrice ? Number(params.minPrice) : undefined,
  maxPrice: params.maxPrice ? Number(params.maxPrice) : undefined,
});

const FILTER_KEYS = { category: null, size: null, color: null, minPrice: null, maxPrice: null };

/** Applies each change to the URL immediately (desktop sidebar). */
export const FilterSidebar = ({ facets, current, basePath, hidden = [] }) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const go = (changes) => startTransition(() => router.push(catalogHref(basePath, current, changes), { scroll: false }));

  return (
    <div aria-busy={isPending} className={cn("transition-opacity", isPending && "opacity-60")}>
      <FilterGroups
        facets={facets}
        selection={toSelection(current)}
        hidden={hidden}
        onToggle={(dim, value) => go({ [dim]: toggleListValue(current[dim], value) })}
        onPrice={(min, max) => go({ minPrice: min, maxPrice: max })}
      />
    </div>
  );
};

FilterSidebar.propTypes = {
  facets: PropTypes.object.isRequired,
  current: PropTypes.object.isRequired,
  basePath: PropTypes.string.isRequired,
  hidden: PropTypes.arrayOf(PropTypes.string),
};

/**
 * Phones: filters in a full-height drawer. Changes are a draft until
 * "Show N pairs", and N is fetched live so the shopper never lands on zero.
 */
export const MobileFilters = ({ facets, current, basePath, hidden = [], fixed = {}, activeCount, total }) => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(current);
  const [preview, setPreview] = useState({ total, facets });
  const abortRef = useRef(null);

  useEffect(() => {
    if (open) {
      setDraft(current);
      setPreview({ total, facets });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const draftKey = JSON.stringify(draft);
  useEffect(() => {
    if (!open || draftKey === JSON.stringify(current)) return undefined;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const url = qs.stringifyUrl(
      { url: `${API}/catalog`, query: { ...fixed, ...draft, page: undefined, limit: 0 } },
      { skipNull: true, skipEmptyString: true }
    );
    const timer = setTimeout(() => {
      fetch(url, { signal: controller.signal })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => data && Array.isArray(data.items) && setPreview({ total: data.total, facets: data.facets }))
        .catch(() => {});
    }, 200);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftKey, open]);

  const apply = () => {
    setOpen(false);
    router.push(catalogHref(basePath, current, { ...FILTER_KEYS, ...pick(draft) }), { scroll: false });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-11 items-center gap-2 border border-ink bg-paper px-4 font-bold lg:hidden"
      >
        <SlidersHorizontal size={16} aria-hidden="true" />
        Filters
        {activeCount > 0 && <span className="tabular bg-ink px-1.5 text-xs text-paper">{activeCount}</span>}
      </button>

      <Dialog open={open} onClose={() => setOpen(false)} className="relative z-50 lg:hidden">
        <div className="fixed inset-0 bg-ink/40" aria-hidden="true" />
        <DialogPanel className="fixed inset-y-0 right-0 flex w-full max-w-sm flex-col border-l border-ink bg-paper">
          <div className="flex items-center justify-between border-b border-ink px-4 py-3">
            <DialogTitle className="width-wide text-xl font-black">Filters</DialogTitle>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close filters" className="flex h-10 w-10 items-center justify-center border border-ink">
              <X size={18} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-4">
            <FilterGroups
              facets={preview.facets}
              selection={toSelection(draft)}
              hidden={hidden}
              onToggle={(dim, value) => setDraft((d) => ({ ...d, [dim]: toggleListValue(d[dim], value) ?? undefined }))}
              onPrice={(min, max) => setDraft((d) => ({ ...d, minPrice: min ?? undefined, maxPrice: max ?? undefined }))}
            />
          </div>
          <div className="grid grid-cols-[auto_1fr] gap-3 border-t border-ink p-4">
            <button
              type="button"
              onClick={() => setDraft((d) => ({ ...d, category: undefined, size: undefined, color: undefined, minPrice: undefined, maxPrice: undefined }))}
              className="border border-ink px-4 font-bold"
            >
              Clear all
            </button>
            <button
              type="button"
              onClick={apply}
              disabled={preview.total === 0}
              className="bg-box px-4 py-3.5 font-bold text-ink disabled:bg-concrete disabled:text-graphite"
            >
              {preview.total === 0 ? "No pairs match" : `Show ${preview.total} ${preview.total === 1 ? "pair" : "pairs"}`}
            </button>
          </div>
        </DialogPanel>
      </Dialog>
    </>
  );
};

const pick = (d) => ({
  category: d.category || null,
  size: d.size || null,
  color: d.color || null,
  minPrice: d.minPrice ?? null,
  maxPrice: d.maxPrice ?? null,
});

MobileFilters.propTypes = {
  facets: PropTypes.object.isRequired,
  current: PropTypes.object.isRequired,
  basePath: PropTypes.string.isRequired,
  hidden: PropTypes.arrayOf(PropTypes.string),
  fixed: PropTypes.object,
  activeCount: PropTypes.number.isRequired,
  total: PropTypes.number.isRequired,
};

/** Sort as a native select: accessible and thumb-friendly on phones. */
export const SortSelect = ({ current, basePath, defaultSort }) => {
  const router = useRouter();
  const value = current.sort || defaultSort;
  const options = useMemo(() => SORTS, []);

  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="font-bold">Sort</span>
      <select
        value={value}
        onChange={(e) =>
          router.push(catalogHref(basePath, current, { sort: e.target.value === defaultSort ? null : e.target.value }), { scroll: false })
        }
        className="h-11 border border-ink bg-paper px-3 pr-8 text-sm font-semibold focus:outline-none focus-visible:outline-box"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>
  );
};

SortSelect.propTypes = {
  current: PropTypes.object.isRequired,
  basePath: PropTypes.string.isRequired,
  defaultSort: PropTypes.string.isRequired,
};
