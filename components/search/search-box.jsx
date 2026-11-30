"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Clock, Search, X } from "lucide-react";
import PropTypes from "prop-types";

import { formatKES } from "@/lib/format";
import { sizeSummary } from "@/lib/variants";
import { GENDERS, genderPath } from "@/lib/gender";
import { searchRank } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import useShop from "@/hooks/use-shop";
import { useTemplate, useWords } from "@/hooks/use-template";

/** This shop's API, read at call time (browser only). */
const api = () => useShop.getState().apiBase;
const RECENT_KEY = "recent-searches";
const MAX_RECENT = 5;
const DEBOUNCE_MS = 180;

const readRecent = () => {
  try {
    const value = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    return Array.isArray(value) ? value.slice(0, MAX_RECENT) : [];
  } catch {
    return [];
  }
};

const writeRecent = (list) => {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, MAX_RECENT)));
  } catch {
    /* storage unavailable */
  }
};

/** Ranked product suggestions; falls back to client-side ranking on older backends. */
async function fetchSuggestions(query, signal) {
  const res = await fetch(
    `${api()}/products/search?query=${encodeURIComponent(query)}&limit=6`,
    { signal }
  );
  if (res.ok) {
    const data = await res.json();
    if (Array.isArray(data)) return data;
  }
  if (res.status !== 404) return [];
  const all = await fetch(`${api()}/products`, { signal });
  if (!all.ok) return [];
  const products = await all.json();
  return products
    .map((p) => ({ p, rank: searchRank(p, query) }))
    .filter(({ rank }) => rank > 0)
    .sort((a, b) => b.rank - a.rank)
    .slice(0, 6)
    .map(({ p }) => p);
}

/**
 * Store search as an ARIA combobox, shown in the search panel. Before typing:
 * recent searches, Male/Female/Kids and brands as chips, then popular pairs.
 * While typing: matching sections, brands and pairs. Full keyboard support.
 */
const SearchBox = ({ categories, autoFocus = false, onNavigate, initialQuery = "" }) => {
  const router = useRouter();
  const w = useWords();
  const { audience } = useTemplate();
  // Shops without a Male / Female / Kids menu don't offer it in search either.
  const genderList = useMemo(() => (audience ? GENDERS : []), [audience]);
  const listboxId = useId();
  const inputRef = useRef(null);
  const rootRef = useRef(null);
  const abortRef = useRef(null);
  const debounceRef = useRef(null);
  const popularLoaded = useRef(false);

  const [query, setQuery] = useState(initialQuery);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [recent, setRecent] = useState([]);
  const [popular, setPopular] = useState([]);

  const trimmed = query.trim();

  useEffect(() => setRecent(readRecent()), []);

  // On the results page, show the current search in the box.
  const pathname = usePathname();
  useEffect(() => {
    if (pathname === "/search") {
      const params = new URLSearchParams(window.location.search);
      setQuery(params.get("q") || params.get("query") || "");
    }
  }, [pathname]);

  const loadPopular = useCallback(async () => {
    if (popularLoaded.current) return;
    popularLoaded.current = true;
    try {
      const res = await fetch(`${api()}/catalog?sort=featured&limit=4`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.items)) return setPopular(data.items);
      }
      const all = await fetch(`${api()}/products`);
      if (all.ok) setPopular((await all.json()).filter((p) => p.isFeatured).slice(0, 4));
    } catch {
      /* popular pairs are optional */
    }
  }, []);

  useEffect(() => {
    loadPopular();
  }, [loadPopular]);

  // Debounced, cancellable suggestions
  useEffect(() => {
    clearTimeout(debounceRef.current);
    abortRef.current?.abort();
    if (trimmed.length < 2) {
      setResults([]);
      setLoading(false);
      return undefined;
    }
    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        setResults(await fetchSuggestions(trimmed, controller.signal));
      } catch (error) {
        if (error.name !== "AbortError") setResults([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, DEBOUNCE_MS);
    return () => clearTimeout(debounceRef.current);
  }, [trimmed]);

  // Flat option list drives both rendering and keyboard navigation.
  const options = useMemo(() => {
    if (trimmed.length < 2) {
      return [
        ...recent.map((term) => ({ type: "recent", key: `r-${term}`, term })),
        ...genderList.map((g) => ({ type: "gender", key: `g-${g.value}`, gender: g })),
        ...categories.map((c) => ({ type: "brand", key: `b-${c.id}`, category: c })),
        ...popular.map((p) => ({ type: "product", key: `p-${p.id}`, product: p })),
      ];
    }
    const keywords = trimmed.toLowerCase().split(/\s+/);
    const brands = categories.filter((c) =>
      keywords.some((kw) => c.name.toLowerCase().includes(kw))
    );
    const genders = genderList.filter((g) => keywords.some((kw) => g.label.toLowerCase().startsWith(kw)));
    return [
      ...genders.map((g) => ({ type: "gender", key: `g-${g.value}`, gender: g })),
      ...brands.map((c) => ({ type: "brand", key: `b-${c.id}`, category: c })),
      ...results.map((p) => ({ type: "product", key: `p-${p.id}`, product: p })),
      { type: "all", key: "all" },
    ];
  }, [trimmed, recent, categories, popular, results, genderList]);

  useEffect(() => setActiveIndex(-1), [trimmed]);

  const remember = (term) => {
    const next = [term, ...recent.filter((t) => t.toLowerCase() !== term.toLowerCase())].slice(0, MAX_RECENT);
    setRecent(next);
    writeRecent(next);
  };

  const go = (href) => {
    inputRef.current?.blur();
    router.push(href);
    onNavigate?.();
  };

  const submit = (term = trimmed) => {
    if (!term) return;
    remember(term);
    go(`/search?q=${encodeURIComponent(term)}`);
  };

  const choose = (option) => {
    if (!option) return submit();
    if (option.type === "recent") {
      setQuery(option.term);
      return submit(option.term);
    }
    if (option.type === "gender") return go(genderPath(option.gender.value));
    if (option.type === "brand") return go(`/category/${option.category.id}`);
    if (option.type === "product") return go(`/product/${option.product.id}`);
    return submit();
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (options.length ? (i + 1) % options.length : -1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (options.length ? (i <= 0 ? options.length - 1 : i - 1) : -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(activeIndex >= 0 ? options[activeIndex] : null);
    } else if (e.key === "Escape" && query) {
      // First Escape clears the field; the panel's own Escape closes it.
      e.preventDefault();
      e.stopPropagation();
      setQuery("");
    }
  };

  const clearRecent = () => {
    setRecent([]);
    writeRecent([]);
  };

  const optionId = (index) => `${listboxId}-opt-${index}`;
  const showPanel = options.length > 0;
  const idle = trimmed.length < 2;

  // Render helpers keep a running index so ids match `options`.
  let index = -1;
  const optionProps = (option) => {
    index += 1;
    const i = index;
    return {
      id: optionId(i),
      role: "option",
      "aria-selected": activeIndex === i,
      onMouseDown: (e) => e.preventDefault(),
      onMouseEnter: () => setActiveIndex(i),
      onClick: () => choose(option),
      className: cn(
        "flex w-full cursor-pointer items-center gap-3 px-3 py-2 text-left",
        activeIndex === i ? "bg-concrete" : "hover:bg-concrete"
      ),
    };
  };

  const recentOptions = options.filter((o) => o.type === "recent");
  const genderOptions = options.filter((o) => o.type === "gender");
  const brandOptions = options.filter((o) => o.type === "brand");
  const productOptions = options.filter((o) => o.type === "product");
  const allOption = options.find((o) => o.type === "all");

  /** A rounded chip (before typing) or a full-width row (while typing). */
  const chipOrRow = (option, label, hint) => {
    const props = optionProps(option);
    return idle ? (
      <li
        key={option.key}
        {...props}
        className={cn(
          "flex cursor-pointer items-center gap-2 rounded-full border border-ink px-4 py-2 text-[0.9375rem] font-semibold",
          props["aria-selected"] ? "bg-ink text-paper" : "bg-paper hover:bg-concrete"
        )}
      >
        {option.type === "recent" && <Clock size={14} aria-hidden="true" className="opacity-60" />}
        {label}
      </li>
    ) : (
      <li key={option.key} {...props}>
        <span className="font-semibold">{label}</span>
        <span className="text-sm text-graphite">{hint}</span>
      </li>
    );
  };

  const groupTitle = (text, action) =>
    idle ? (
      <div className="flex items-baseline justify-between gap-4 pb-2.5">
        <span className="text-sm font-bold text-graphite">{text}</span>
        {action}
      </div>
    ) : (
      <div className="px-3 pb-1 text-sm font-bold text-graphite">{text}</div>
    );

  return (
    <div ref={rootRef} className="w-full">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          choose(activeIndex >= 0 ? options[activeIndex] : null);
        }}
        className="flex h-14 items-center border-2 border-ink bg-paper focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-2 focus-within:outline-box"
      >
        <Search className="ml-4 h-5 w-5 shrink-0" aria-hidden="true" />
        <label htmlFor={`${listboxId}-input`} className="sr-only">Search {w.items}</label>
        <input
          ref={inputRef}
          id={`${listboxId}-input`}
          type="search"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={activeIndex >= 0 ? optionId(activeIndex) : undefined}
          autoComplete="off"
          autoFocus={autoFocus}
          // Headless UI dialogs move focus to the element marked data-autofocus.
          data-autofocus={autoFocus || undefined}
          enterKeyHint="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={w.shoe ? "Search brands, models, colours" : `Search ${w.groups}, ${w.items}, colours`}
          className="min-w-0 flex-1 bg-transparent px-3 text-lg placeholder:text-graphite focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="flex h-full w-11 items-center justify-center text-graphite hover:text-ink"
          >
            <X size={18} />
          </button>
        )}
        <button
          type="submit"
          className="hidden h-full border-l-2 border-ink bg-ink px-5 font-bold text-paper hover:bg-box hover:text-on-box sm:block"
        >
          Search
        </button>
      </form>

      {showPanel && (
        <ul id={listboxId} role="listbox" aria-label="Search suggestions" className={cn("mt-6 pb-2", idle ? "space-y-7" : "-mx-3 space-y-4")}>
          {recentOptions.length > 0 && (
            <li role="presentation">
              {groupTitle(
                "Recent searches",
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={clearRecent} className="text-sm font-semibold underline underline-offset-4 hover:text-graphite">
                  Clear
                </button>
              )}
              <ul role="group" aria-label="Recent searches" className="flex flex-wrap gap-2">
                {recentOptions.map((o) => chipOrRow(o, o.term))}
              </ul>
            </li>
          )}

          {genderOptions.length > 0 && (
            <li role="presentation">
              {groupTitle(idle ? "Shop for" : "Sections")}
              <ul role="group" aria-label="Shop for" className={cn(idle && "flex flex-wrap gap-2")}>
                {genderOptions.map((o) => chipOrRow(o, o.gender.label, `All ${w.items}`))}
              </ul>
            </li>
          )}

          {brandOptions.length > 0 && (
            <li role="presentation">
              {groupTitle(w.Groups)}
              <ul role="group" aria-label={w.Groups} className={cn(idle && "flex flex-wrap gap-2")}>
                {brandOptions.map((o) => chipOrRow(o, <span className="capitalize">{o.category.name}</span>, `All ${w.items}`))}
              </ul>
            </li>
          )}

          {productOptions.length > 0 && (
            <li role="presentation">
              {groupTitle(idle ? `Popular ${w.items}` : w.Items)}
              <ul role="group" aria-label={idle ? `Popular ${w.items}` : w.Items} className={cn(idle && "grid grid-cols-2 gap-3 sm:grid-cols-4")}>
                {productOptions.map((option) => {
                  const p = option.product;
                  const props = optionProps(option);
                  return idle ? (
                    <li
                      key={option.key}
                      {...props}
                      className={cn("cursor-pointer border border-ink bg-paper transition-colors hover:bg-concrete", props["aria-selected"] && "outline outline-[3px] outline-offset-2 outline-box")}
                    >
                      <span className="relative block aspect-square border-b border-ink bg-[#ECEEEE]">
                        {p.images?.[0]?.url && <Image src={p.images[0].url} alt="" fill sizes="(min-width: 640px) 12rem, 45vw" className="object-cover" />}
                      </span>
                      <span className="block p-2.5">
                        <span className="product-name block truncate text-[0.9375rem] font-semibold">{p.name}</span>
                        <span className="mt-0.5 flex justify-between gap-2 text-sm">
                          <span className="tabular font-bold">{w.simple ? "" : sizeSummary(p, w.shoe)}</span>
                          <span className="tabular text-graphite">{formatKES(p.priceMin ?? p.price)}</span>
                        </span>
                      </span>
                    </li>
                  ) : (
                    <li key={option.key} {...props}>
                      <span className="relative h-12 w-12 shrink-0 border border-ink/20 bg-[#ECEEEE]">
                        {p.images?.[0]?.url && <Image src={p.images[0].url} alt="" fill sizes="48px" className="object-cover" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="product-name block truncate font-semibold">{p.name}</span>
                        <span className="flex gap-3 text-sm text-graphite">
                          <span className="capitalize">{p.category?.name}</span>
                          <span className="tabular">{w.simple ? "" : sizeSummary(p, w.shoe)}</span>
                        </span>
                      </span>
                      <span className="tabular shrink-0 font-semibold">{formatKES(p.priceMin ?? p.price)}</span>
                    </li>
                  );
                })}
              </ul>
            </li>
          )}

          {!idle && results.length === 0 && !loading && (
            <li role="presentation" className="px-3 py-2 text-graphite">
              No {w.items} match &ldquo;{trimmed}&rdquo; yet. {w.shoe ? "Try a brand or model, like Jordan or Samba." : `Try a ${w.group} or product name.`}
            </li>
          )}
          {!idle && loading && results.length === 0 && (
            <li role="presentation" className="px-3 py-2 text-graphite">Searching…</li>
          )}

          {allOption && (() => {
            const props = optionProps(allOption);
            return (
              <li {...props} className={cn(props.className, "border-t border-ink/15 py-3.5 font-bold")}>
                <Search size={16} aria-hidden="true" />
                See all results for &ldquo;{trimmed}&rdquo;
              </li>
            );
          })()}
        </ul>
      )}
    </div>
  );
};

SearchBox.propTypes = {
  categories: PropTypes.array.isRequired,
  autoFocus: PropTypes.bool,
  onNavigate: PropTypes.func,
  initialQuery: PropTypes.string,
};

export default SearchBox;
