"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import usePagePath from "@/hooks/use-page-path";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { SignInButton } from "@clerk/nextjs";
import { ArrowRight, ChevronDown, Heart, Search, X } from "lucide-react";
import PropTypes from "prop-types";

import StoreLogo from "@/components/store-logo";
import { BRAND_FILTER_FROM, BrandPreview, BrandShape, sortBrands } from "@/components/brand-nav/brand-panel";
import useSaved, { selectSavedCount } from "@/hooks/use-saved";
import { useTemplate, useWords } from "@/hooks/use-template";
import { GENDERS, genderPath } from "@/lib/gender";
import { cn } from "@/lib/utils";

/**
 * Phone and tablet menu: Male, Female and Kids at the top, then large brand rows. Each row
 * opens in place to show sizes in stock, newest pairs and a "Shop all" link.
 * The brand you are on starts open. Details load when a row is opened.
 * Long lists are A-Z (empty brands last) with a name filter.
 * Loaded on demand by MobileMenu (the trigger button).
 */
const MobileMenuDialog = ({ open, onClose: close, brands, store, signedIn }) => {
  const w = useWords();
  const { audience } = useTemplate();
  // Loaded on demand after the page is up, so the saved count is already known here.
  const savedCount = useSaved(selectSavedCount);
  const pathname = usePagePath();
  const current = brands.find((b) => pathname === `/category/${b.id}`)?.id ?? null;
  const [expanded, setExpanded] = useState(current);
  const [query, setQuery] = useState("");
  const many = brands.length > 4;
  const ordered = useMemo(() => (many ? sortBrands(brands) : brands), [many, brands]);
  const shown = query.trim()
    ? ordered.filter((b) => b.name.toLowerCase().includes(query.trim().toLowerCase()))
    : ordered;

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setExpanded(current ?? (brands.length === 1 ? brands[0].id : null));
  }, [open, current, brands]);

  return (
    <Dialog open={open} onClose={close} className="relative z-50 lg:hidden">
      <div className="fixed inset-0 bg-ink/40" aria-hidden="true" />
      <DialogPanel className="fixed inset-y-0 left-0 flex w-full max-w-md flex-col border-r border-ink bg-paper">
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-ink bg-concrete px-4">
          <DialogTitle className="sr-only">Menu</DialogTitle>
          <Link href="/" onClick={close} aria-label={`${store.name} home`} className="min-w-0">
            <StoreLogo store={store} base={17} className="max-w-[70vw]" />
          </Link>
          <button type="button" onClick={close} aria-label="Close menu" className="-mr-2 flex h-11 w-11 items-center justify-center">
            <X size={24} aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Shop" className="flex-1 overflow-y-auto">
          {audience && (
          <ul className="border-b-2 border-ink">
            {GENDERS.map((g) => {
              const href = genderPath(g.value);
              return (
                <li key={g.value} className="border-b border-ink/20 last:border-b-0">
                  <Link
                    href={href}
                    onClick={close}
                    aria-current={pathname === href ? "page" : undefined}
                    className="flex h-16 items-center justify-between gap-4 px-4 aria-[current=page]:bg-concrete"
                  >
                    <span className="width-extra text-2xl font-black tracking-tight">{g.label}</span>
                    <ArrowRight size={22} aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
          )}
          <h2 className="px-4 pb-1 pt-5 text-sm font-bold text-graphite">{w.Group}</h2>
          {brands.length > BRAND_FILTER_FROM && (
            <div className="sticky top-0 z-10 border-b border-ink/20 bg-paper p-4">
              <label className="flex h-11 items-center gap-2 border border-ink bg-paper px-3 focus-within:outline focus-within:outline-2 focus-within:outline-box">
                <Search size={18} aria-hidden="true" className="shrink-0 text-graphite" />
                <span className="sr-only">Find a {w.group}</span>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Find a ${w.group} (${brands.length})`}
                  className="w-full bg-transparent text-base placeholder:text-graphite focus:outline-none"
                />
              </label>
            </div>
          )}
          {shown.length === 0 && <p className="p-4 text-graphite">No {w.group} called &ldquo;{query}&rdquo;.</p>}
          <ul>
            {shown.map((brand) => {
              const isOpen = expanded === brand.id;
              const panelId = `menu-brand-${brand.id}`;
              return (
                <li key={brand.id} className="border-b border-ink/20">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setExpanded(isOpen ? null : brand.id)}
                      className={cn(
                        "flex w-full items-center justify-between gap-4 px-4 text-left",
                        many ? "h-16" : "h-[4.75rem]",
                        brand.total === 0 && "text-graphite"
                      )}
                    >
                      <span className="flex min-w-0 items-baseline gap-3">
                        <span className={cn("width-extra truncate font-black capitalize tracking-tight", many ? "text-2xl" : "text-[1.875rem]")}>{brand.name}</span>
                        <span className="shrink-0 text-sm text-graphite">{w.count(brand.total)}</span>
                      </span>
                      <ChevronDown size={22} aria-hidden="true" className={cn("shrink-0 transition-transform", isOpen && "rotate-180")} />
                    </button>
                  </h3>
                  {isOpen && (
                    <div id={panelId} className="px-4 pb-6">
                      <BrandPreview brand={brand} layout="row" onNavigate={close} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex shrink-0 gap-3 border-t border-ink bg-concrete p-4">
          <Link href="/" onClick={close} className="flex h-11 flex-1 items-center justify-center border border-ink bg-paper text-sm font-bold">
            Shop by size
          </Link>
          <Link href="/saved" onClick={close} className="flex h-11 flex-1 items-center justify-center gap-1.5 border border-ink bg-paper text-sm font-bold">
            <Heart size={16} aria-hidden="true" />
            Saved
            <span className="tabular font-normal text-graphite">{savedCount}</span>
          </Link>
          {signedIn ? (
            <Link href="/orders" onClick={close} className="flex h-11 flex-1 items-center justify-center border border-ink bg-paper text-sm font-bold">
              Your orders
            </Link>
          ) : (
            <SignInButton mode="modal">
              <button type="button" onClick={close} className="h-11 flex-1 border border-ink bg-paper text-sm font-bold">
                Sign in
              </button>
            </SignInButton>
          )}
        </div>
      </DialogPanel>
    </Dialog>
  );
};

MobileMenuDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  brands: PropTypes.arrayOf(BrandShape).isRequired,
  store: PropTypes.object.isRequired,
  signedIn: PropTypes.bool,
};

export default MobileMenuDialog;
