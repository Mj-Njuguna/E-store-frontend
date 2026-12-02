"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import PropTypes from "prop-types";

import { headerIconClass } from "@/components/ui/header-icon";
import useLazyOpen from "@/hooks/use-lazy-open";
import { cn } from "@/lib/utils";

const loadDialog = () => import("@/components/search/search-dialog");
const SearchDialog = dynamic(loadDialog, { ssr: false });

/**
 * Search, opened from a compact field in the navbar (an icon on phones) or
 * the "/" key. It drops a full-width panel over the header: logo, a large
 * search field and Cancel, with suggestions underneath. Escape, Cancel,
 * the backdrop or choosing a result closes it. The panel's code loads on
 * hover or focus of the trigger, or on first open.
 */
const SearchPanel = ({ categories, store }) => {
  const [open, setOpen] = useState(false);
  const { mounted, prefetch } = useLazyOpen(open, loadDialog);
  const pathname = usePathname();
  const close = () => setOpen(false);

  useEffect(close, [pathname]);

  // "/" opens search from anywhere that isn't already a text field.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target;
      if (t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      e.preventDefault();
      setOpen(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const trigger = { onClick: () => setOpen(true), onPointerEnter: prefetch, onFocus: prefetch, onTouchStart: prefetch };

  return (
    <>
      {/* Tablets and up: looks like a field, opens the panel. */}
      <button
        type="button"
        {...trigger}
        aria-haspopup="dialog"
        className="group hidden h-11 w-56 items-center gap-2.5 border border-ink bg-paper pl-3 pr-2 text-left text-[0.9375rem] text-graphite transition-colors hover:bg-concrete md:flex xl:w-64"
      >
        <Search size={17} aria-hidden="true" className="shrink-0 text-ink" />
        <span className="flex-1">Search</span>
        <kbd aria-hidden="true" className="flex h-6 w-6 items-center justify-center border border-ink/30 font-sans text-xs text-graphite group-hover:border-ink/60">/</kbd>
      </button>
      {/* Phones: an icon. */}
      <button
        type="button"
        {...trigger}
        aria-haspopup="dialog"
        aria-label="Search"
        className={cn(headerIconClass, "md:hidden")}
      >
        <Search size={22} aria-hidden="true" />
      </button>

      {mounted && <SearchDialog open={open} onClose={close} categories={categories} store={store} />}
    </>
  );
};

SearchPanel.propTypes = {
  categories: PropTypes.array.isRequired,
  store: PropTypes.object.isRequired,
};

export default SearchPanel;
