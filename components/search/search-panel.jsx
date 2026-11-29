"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from "@headlessui/react";
import { Search } from "lucide-react";
import PropTypes from "prop-types";

import SearchBox from "@/components/search/search-box";
import StoreLogo from "@/components/store-logo";

/**
 * Search, opened from a compact field in the navbar (an icon on phones) or
 * the "/" key. It drops a full-width panel over the header: logo, a large
 * search field and Cancel, with suggestions underneath. Escape, Cancel,
 * the backdrop or choosing a result closes it.
 */
const SearchPanel = ({ categories, store }) => {
  const [open, setOpen] = useState(false);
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

  return (
    <>
      {/* Tablets and up: looks like a field, opens the panel. */}
      <button
        type="button"
        onClick={() => setOpen(true)}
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
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label="Search"
        className="flex h-10 w-10 items-center justify-center border border-ink bg-paper md:hidden"
      >
        <Search size={18} aria-hidden="true" />
      </button>

      <Dialog open={open} onClose={close} className="relative z-50">
        <DialogBackdrop
          transition
          className="fixed inset-0 bg-ink/40 duration-200 ease-out data-[closed]:opacity-0 motion-reduce:transition-none"
        />
        <div className="fixed inset-x-0 top-0 max-h-[100dvh] overflow-y-auto">
          <DialogPanel
            transition
            className="min-h-[100dvh] border-b-2 border-ink bg-paper duration-200 ease-out data-[closed]:-translate-y-6 data-[closed]:opacity-0 motion-reduce:transition-none md:min-h-0"
          >
            <DialogTitle className="sr-only">Search</DialogTitle>
            <div className="mx-auto grid w-full max-w-page grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 px-4 pb-8 pt-4 sm:px-6 lg:grid-cols-[1fr_minmax(0,52rem)_1fr] lg:gap-x-10 lg:px-10 lg:pb-12 lg:pt-5">
              <Link href="/" onClick={close} aria-label={`${store.name} home`} className="hidden h-14 items-center lg:flex">
                <StoreLogo store={store} compact className="max-w-[14rem]" />
              </Link>
              <SearchBox categories={categories} autoFocus onNavigate={close} />
              <button
                type="button"
                onClick={close}
                className="flex h-14 items-center justify-self-end font-bold underline-offset-4 hover:underline"
              >
                Cancel
              </button>
            </div>
          </DialogPanel>
        </div>
      </Dialog>
    </>
  );
};

SearchPanel.propTypes = {
  categories: PropTypes.array.isRequired,
  store: PropTypes.object.isRequired,
};

export default SearchPanel;
