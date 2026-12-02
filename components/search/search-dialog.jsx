"use client";

import Link from "next/link";
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from "@headlessui/react";
import PropTypes from "prop-types";

import SearchBox from "@/components/search/search-box";
import StoreLogo from "@/components/store-logo";

/**
 * The search panel itself: logo, a large search field and Cancel, with suggestions underneath.
 * Loaded on demand by SearchPanel, so Headless UI and the search box stay out of the first load.
 */
const SearchDialog = ({ open, onClose, categories, store }) => (
  <Dialog open={open} onClose={onClose} className="relative z-50">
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
          <Link href="/" onClick={onClose} aria-label={`${store.name} home`} className="hidden h-14 items-center lg:flex">
            <StoreLogo store={store} compact className="max-w-[14rem]" />
          </Link>
          <SearchBox categories={categories} autoFocus onNavigate={onClose} />
          <button
            type="button"
            onClick={onClose}
            className="flex h-14 items-center justify-self-end font-bold underline-offset-4 hover:underline"
          >
            Cancel
          </button>
        </div>
      </DialogPanel>
    </div>
  </Dialog>
);

SearchDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  categories: PropTypes.array.isRequired,
  store: PropTypes.object.isRequired,
};

export default SearchDialog;
