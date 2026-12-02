"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import usePagePath from "@/hooks/use-page-path";
import { ChevronDown, Search } from "lucide-react";
import PropTypes from "prop-types";

import { BRAND_FILTER_FROM, BrandPreview, BrandShape, sortBrands } from "@/components/brand-nav/brand-panel";
import { loadBrandDetails } from "@/hooks/use-brand-details";
import { useTemplate, useWords } from "@/hooks/use-template";
import { GENDERS, genderPath } from "@/lib/gender";
import { cn } from "@/lib/utils";

const OPEN_DELAY = 120;
const CLOSE_DELAY = 220;

const triggerClass = (expanded, active) =>
  cn(
    "relative -mb-px flex items-center gap-1.5 border-x px-3 text-[0.9375rem] font-semibold capitalize transition-colors",
    expanded ? "border-ink bg-paper text-ink" : "border-transparent text-graphite hover:text-ink",
    active && !expanded && "text-ink underline decoration-2 underline-offset-[6px]"
  );

/** Many brands: A-Z list on the left (with a name filter when long), the hovered or focused brand on the right. */
const Directory = ({ brands, currentId, onNavigate }) => {
  const w = useWords();
  const sorted = useMemo(() => sortBrands(brands), [brands]);
  const [query, setQuery] = useState("");
  const shown = query.trim()
    ? sorted.filter((b) => b.name.toLowerCase().includes(query.trim().toLowerCase()))
    : sorted;
  const [activeId, setActiveId] = useState(currentId ?? sorted[0]?.id);
  const active = shown.find((b) => b.id === activeId) ?? shown[0];
  const hoverTimer = useRef(null);
  useEffect(() => () => clearTimeout(hoverTimer.current), []);

  const preview = (id) => {
    loadBrandDetails(id).catch(() => {});
    setActiveId(id);
  };

  return (
    <div className="grid grid-cols-[minmax(0,26rem)_1fr]">
      <div className="flex max-h-[min(70vh,36rem)] flex-col border-r border-ink/20 py-6 pr-8">
        <div className="flex items-baseline justify-between gap-4">
          <p className="width-wide text-xl font-black">All {w.groups}</p>
          <p className="text-sm text-graphite">{brands.length}</p>
        </div>
        {brands.length > BRAND_FILTER_FROM && (
          <label className="mt-4 flex h-10 items-center gap-2 border border-ink bg-paper px-3 focus-within:outline focus-within:outline-2 focus-within:outline-box">
            <Search size={16} aria-hidden="true" className="shrink-0 text-graphite" />
            <span className="sr-only">Find a {w.group}</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Find a ${w.group}`}
              className="w-full bg-transparent text-sm placeholder:text-graphite focus:outline-none"
            />
          </label>
        )}
        <ul className="-mx-2 mt-3 grid flex-1 grid-cols-2 content-start gap-x-2 overflow-y-auto">
          {shown.map((b) => {
            const isActive = active?.id === b.id;
            return (
              <li key={b.id}>
                <Link
                  href={`/category/${b.id}`}
                  onClick={onNavigate}
                  onFocus={() => preview(b.id)}
                  onPointerEnter={() => {
                    clearTimeout(hoverTimer.current);
                    hoverTimer.current = setTimeout(() => preview(b.id), 60);
                  }}
                  aria-current={b.id === currentId ? "page" : undefined}
                  className={cn(
                    "flex items-baseline justify-between gap-3 px-2 py-2 text-[0.9375rem]",
                    isActive ? "bg-ink text-paper" : "hover:bg-concrete",
                    b.total === 0 && !isActive && "text-graphite"
                  )}
                >
                  <span className="truncate font-semibold capitalize">{b.name}</span>
                  <span className={cn("tabular shrink-0 text-xs", isActive ? "text-paper/70" : "text-graphite")}>{b.total}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        {shown.length === 0 && <p className="mt-3 text-sm text-graphite">No {w.group} called &ldquo;{query}&rdquo;.</p>}
      </div>
      <div className="min-w-0 py-6 pl-10">{active && <BrandPreview key={active.id} brand={active} layout="compact" onNavigate={onNavigate} />}</div>
    </div>
  );
};

Directory.propTypes = { brands: PropTypes.arrayOf(BrandShape).isRequired, currentId: PropTypes.string, onNavigate: PropTypes.func };

/**
 * Desktop shop navigation (lg and up): Male, Female and Kids links, then one
 * "Brand" button whose panel lists every brand A-Z with a preview of the one
 * hovered. The panel opens on click, Enter or Space, and on hover for mouse
 * users; Escape, an outside click or a page change closes it. It is
 * positioned against the sticky <header>.
 */
const BrandMenu = ({ brands }) => {
  const [openId, setOpenId] = useState(null);
  const pathname = usePagePath();
  const rootRef = useRef(null);
  const timer = useRef(null);
  const buttons = useRef({});
  const baseId = useId();
  const w = useWords();
  const { audience } = useTemplate();
  const currentId = brands.find((b) => pathname === `/category/${b.id}`)?.id;

  const clear = () => clearTimeout(timer.current);
  const later = (fn, ms) => {
    clear();
    timer.current = setTimeout(fn, ms);
  };
  const close = useCallback(() => {
    clear();
    setOpenId(null);
  }, []);

  useEffect(close, [pathname, close]);
  useEffect(() => {
    if (!openId) return undefined;
    const onDown = (e) => rootRef.current && !rootRef.current.contains(e.target) && close();
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      buttons.current[openId]?.focus();
      close();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [openId, close]);
  useEffect(() => clear, []);

  // A few brands: warm their details once the page is idle, so the preview opens filled.
  useEffect(() => {
    if (brands.length > 4) return undefined;
    const warm = () => brands.forEach((b) => b.total > 0 && loadBrandDetails(b.id).catch(() => {}));
    const id = window.requestIdleCallback ? window.requestIdleCallback(warm) : setTimeout(warm, 1500);
    return () => (window.cancelIdleCallback ? window.cancelIdleCallback(id) : clearTimeout(id));
  }, [brands]);

  const mouse = (e) => e.pointerType === "mouse";
  const triggers = [{ id: "all", label: w.Group, active: Boolean(currentId) }];

  return (
    <div ref={rootRef} className="hidden self-stretch lg:flex" onPointerLeave={(e) => mouse(e) && later(close, CLOSE_DELAY)}>
      <nav aria-label="Shop" className="flex items-stretch">
        <ul className="flex items-stretch">
          {(audience ? GENDERS : []).map((g) => {
            const href = genderPath(g.value);
            const active = pathname === href;
            return (
              <li key={g.value} className="flex">
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  onPointerEnter={(e) => mouse(e) && openId && later(close, 0)}
                  className={triggerClass(false, active)}
                >
                  {g.label}
                </Link>
              </li>
            );
          })}
          {triggers.map((t) => {
            const expanded = openId === t.id;
            return (
              <li key={t.id} className="flex">
                <button
                  ref={(el) => (buttons.current[t.id] = el)}
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={`${baseId}-panel`}
                  onClick={() => (expanded ? close() : (clear(), setOpenId(t.id)))}
                  onPointerEnter={(e) => mouse(e) && later(() => setOpenId(t.id), openId ? 0 : OPEN_DELAY)}
                  className={triggerClass(expanded, t.active)}
                >
                  {t.label}
                  <ChevronDown size={14} strokeWidth={2.5} aria-hidden="true" className={cn("transition-transform", expanded && "rotate-180")} />
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {openId && (
        <div
          id={`${baseId}-panel`}
          role="region"
          aria-label={`All ${w.groups}`}
          onPointerEnter={(e) => mouse(e) && clear()}
          className="absolute inset-x-0 top-full z-40 border-b-2 border-ink bg-paper shadow-[0_24px_0_0_rgba(0,0,0,0.12)]"
        >
          <div className="mx-auto w-full max-w-page px-10">
            <Directory brands={brands} currentId={currentId} onNavigate={close} />
          </div>
        </div>
      )}
    </div>
  );
};

BrandMenu.propTypes = { brands: PropTypes.arrayOf(BrandShape).isRequired };

export default BrandMenu;
