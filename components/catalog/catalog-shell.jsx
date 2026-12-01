"use client";

import { useEffect, useRef, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import PropTypes from "prop-types";

import { cn } from "@/lib/utils";
import { useWords } from "@/hooks/use-template";

const STORAGE_KEY = "catalog-filters-hidden";

/**
 * Catalog layout: a toolbar that sticks under the navbar (title and count on
 * the left; Hide filters, the phone Filters button and Sort on the right),
 * the filter sidebar and the results. On desktop the sidebar can be hidden
 * to give the pairs the full width; the choice is remembered on this device.
 */
const CatalogShell = ({ heading, count, sidebar, mobileFilters, sort, children }) => {
  const w = useWords();
  const [hidden, setHidden] = useState(false);
  const [animate, setAnimate] = useState(false);
  const asideRef = useRef(null);

  // Hidden filters leave the tab order and the accessibility tree. React 18
  // doesn't pass `inert` through JSX, so set the property directly.
  useEffect(() => {
    if (asideRef.current) asideRef.current.inert = hidden;
  }, [hidden]);

  useEffect(() => {
    try {
      setHidden(window.localStorage.getItem(STORAGE_KEY) === "1");
    } catch {
      // Storage blocked: filters stay shown.
    }
    // Only animate changes the shopper makes, not the restored state.
    const id = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const toggle = () => {
    setHidden((h) => {
      try {
        window.localStorage.setItem(STORAGE_KEY, h ? "0" : "1");
      } catch {
        // Not remembered; still works for this visit.
      }
      return !h;
    });
  };

  return (
    // data-filters lets the results grid add a column when the sidebar is hidden.
    <div className="group/catalog" data-filters={hidden ? "hidden" : "shown"}>
      <div className="z-20 border-b border-ink bg-concrete sticky-under-nav lg:sticky lg:top-[var(--nav-offset)]">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
          <div className="flex min-w-0 items-baseline gap-3">
            {heading}
            <p className="tabular shrink-0 text-graphite" aria-live="polite">
              {w.count(count)}
            </p>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={toggle}
              aria-expanded={!hidden}
              aria-controls="catalog-filters"
              className="hidden h-11 items-center gap-2 px-2 text-sm font-bold hover:underline hover:underline-offset-4 lg:flex"
            >
              {hidden ? "Show filters" : "Hide filters"}
              <SlidersHorizontal size={16} aria-hidden="true" />
            </button>
            {mobileFilters}
            {sort}
          </div>
        </div>
      </div>

      <div className="flex items-start pt-6">
        <aside
          id="catalog-filters"
          aria-label="Filters"
          ref={asideRef}
          className={cn(
            "sticky top-[calc(var(--nav-offset)+5.5rem)] hidden shrink-0 overflow-hidden lg:block",
            animate && "transition-[width,margin,opacity,top] duration-300 ease-out motion-reduce:transition-none",
            // Shown: 6px wider and pulled 6px left, so rings and focus outlines on the
            // left edge aren't clipped while the filters stay in line with the page.
            hidden ? "mr-0 w-0 opacity-0" : "-ml-1.5 mr-10 w-[16.375rem] opacity-100"
          )}
        >
          {/* Fixed width inside, so the filters don't reflow while the panel slides. */}
          <div className="no-scrollbar max-h-[calc(100vh-10.5rem)] w-[16.375rem] overflow-y-auto pl-1.5 pr-2 pt-1">{sidebar}</div>
        </aside>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
};

CatalogShell.propTypes = {
  heading: PropTypes.node,
  count: PropTypes.number.isRequired,
  sidebar: PropTypes.node.isRequired,
  mobileFilters: PropTypes.node,
  sort: PropTypes.node,
  children: PropTypes.node.isRequired,
};

export default CatalogShell;
