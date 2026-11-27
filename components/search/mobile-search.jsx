"use client";

import { useState } from "react";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { Search, X } from "lucide-react";
import PropTypes from "prop-types";

import SearchBox from "@/components/search/search-box";

/**
 * Phones get a full-screen search instead of a cramped header field.
 */
const MobileSearch = ({ categories }) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search"
        className="flex h-10 w-10 items-center justify-center border border-ink bg-paper md:hidden"
      >
        <Search size={18} />
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} className="relative z-50 md:hidden">
        <DialogPanel className="fixed inset-0 overflow-y-auto bg-paper p-4">
          <div className="mb-3 flex items-center justify-between">
            <DialogTitle className="text-lg font-bold">Search</DialogTitle>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close search"
              className="flex h-10 w-10 items-center justify-center border border-ink"
            >
              <X size={18} />
            </button>
          </div>
          <SearchBox categories={categories} variant="overlay" autoFocus onNavigate={() => setOpen(false)} />
        </DialogPanel>
      </Dialog>
    </>
  );
};

MobileSearch.propTypes = {
  categories: PropTypes.array.isRequired,
};

export default MobileSearch;
