"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogPanel, DialogTitle, Listbox, ListboxButton, ListboxOption, ListboxOptions } from "@headlessui/react";
import { Check, ChevronDown, SlidersHorizontal, X } from "lucide-react";
import qs from "query-string";
import PropTypes from "prop-types";

import FilterGroups from "@/components/catalog/filter-groups";
import { SORTS } from "@/lib/catalog";
import { catalogHref, toggleListValue } from "@/lib/catalog-href";
import { listParam } from "@/lib/catalog-params";
import { cn } from "@/lib/utils";
import useShop from "@/hooks/use-shop";
import { useWords } from "@/hooks/use-template";

/** This shop's API, read at call time (browser only). */
const api = () => useShop.getState().apiBase;

const toSelection = (params) => ({
  gender: listParam(params.gender),
  category: listParam(params.category),
  size: listParam(params.size),
  color: listParam(params.color),
  minPrice: params.minPrice ? Number(params.minPrice) : undefined,
  maxPrice: params.maxPrice ? Number(params.maxPrice) : undefined,
});

const FILTER_KEYS = { gender: null, category: null, size: null, color: null, minPrice: null, maxPrice: null };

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
  const w = useWords();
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
      { url: `${api()}/catalog`, query: { ...fixed, ...draft, page: undefined, limit: 0 } },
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
          <div className="no-scrollbar flex-1 overflow-y-auto px-4 pt-1">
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
              onClick={() => setDraft((d) => ({ ...d, gender: hidden.includes("gender") ? d.gender : undefined, category: hidden.includes("category") ? d.category : undefined, size: undefined, color: undefined, minPrice: undefined, maxPrice: undefined }))}
              className="border border-ink px-4 font-bold"
            >
              Clear all
            </button>
            <button
              type="button"
              onClick={apply}
              disabled={preview.total === 0}
              className="bg-box px-4 py-3.5 font-bold text-on-box disabled:bg-concrete disabled:text-graphite"
            >
              {preview.total === 0 ? `No ${w.items} match` : `Show ${w.count(preview.total)}`}
            </button>
          </div>
        </DialogPanel>
      </Dialog>
    </>
  );
};

const pick = (d) => ({
  gender: d.gender || null,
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

/**
 * Sort menu: a labelled button opening a short list. Keyboard: arrows,
 * Enter, Escape and type-ahead (Headless UI Listbox).
 */
export const SortSelect = ({ current, basePath, defaultSort }) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const value = current.sort || defaultSort;
  const selected = SORTS.find((o) => o.value === value) ?? SORTS[0];

  const choose = (next) =>
    startTransition(() =>
      router.push(catalogHref(basePath, current, { sort: next === defaultSort ? null : next }), { scroll: false })
    );

  return (
    <Listbox value={value} onChange={choose}>
      <ListboxButton
        aria-busy={isPending}
        className="group flex h-11 items-center gap-2 border border-ink bg-paper pl-3 pr-2.5 text-sm data-[open]:bg-ink data-[open]:text-paper focus:outline-none data-[focus]:outline data-[focus]:outline-2 data-[focus]:outline-offset-2 data-[focus]:outline-box"
      >
        <span className="text-graphite group-data-[open]:text-paper/70">Sort by</span>
        <span className="font-bold">{selected.label}</span>
        <ChevronDown size={16} strokeWidth={2.5} aria-hidden="true" className="transition-transform group-data-[open]:rotate-180" />
      </ListboxButton>
      <ListboxOptions
        anchor={{ to: "bottom end", gap: 6 }}
        className="z-40 w-[var(--button-width)] min-w-[15rem] border-2 border-ink bg-paper py-1.5 shadow-[6px_6px_0_0_rgba(0,0,0,0.12)] focus:outline-none"
      >
        {SORTS.map((o) => (
          <ListboxOption
            key={o.value}
            value={o.value}
            className="group flex cursor-pointer items-center justify-between gap-4 px-4 py-2.5 text-[0.9375rem] data-[focus]:bg-concrete data-[selected]:font-bold"
          >
            {o.label}
            <Check size={16} strokeWidth={3} aria-hidden="true" className="invisible text-ink group-data-[selected]:visible" />
          </ListboxOption>
        ))}
      </ListboxOptions>
    </Listbox>
  );
};

SortSelect.propTypes = {
  current: PropTypes.object.isRequired,
  basePath: PropTypes.string.isRequired,
  defaultSort: PropTypes.string.isRequired,
};
