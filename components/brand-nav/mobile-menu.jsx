"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { SignInButton } from "@clerk/nextjs";
import { ChevronDown, Menu, X } from "lucide-react";
import PropTypes from "prop-types";

import StoreLogo from "@/components/store-logo";
import { BrandNewest, BrandShape, BrandSizes, ShopAllLink, pairs } from "@/components/brand-nav/brand-panel";
import { cn } from "@/lib/utils";

/**
 * Phone and tablet menu: a full-height drawer of large brand rows. Each row
 * opens in place to show sizes in stock, newest pairs and a "Shop all" link.
 * The brand you are on starts open.
 */
const MobileMenu = ({ brands, store, signedIn }) => {
  const pathname = usePathname();
  const current = brands.find((b) => pathname === `/category/${b.id}`)?.id ?? null;
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(current);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (open) setExpanded(current ?? (brands.length === 1 ? brands[0].id : null));
  }, [open, current, brands]);

  const close = () => setOpen(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        className="-ml-2 flex h-11 w-11 shrink-0 items-center justify-center lg:hidden"
      >
        <Menu size={24} aria-hidden="true" />
      </button>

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

          <nav aria-label="Brands" className="flex-1 overflow-y-auto">
            <ul>
              {brands.map((brand) => {
                const isOpen = expanded === brand.id;
                const panelId = `menu-brand-${brand.id}`;
                return (
                  <li key={brand.id} className="border-b border-ink/20">
                    <h2>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => setExpanded(isOpen ? null : brand.id)}
                        className="flex h-[4.75rem] w-full items-center justify-between gap-4 px-4 text-left"
                      >
                        <span className="flex min-w-0 items-baseline gap-3">
                          <span className="width-extra truncate text-[1.875rem] font-black capitalize tracking-tight">{brand.name}</span>
                          <span className="shrink-0 text-sm text-graphite">{pairs(brand.total)}</span>
                        </span>
                        <ChevronDown size={22} aria-hidden="true" className={cn("shrink-0 transition-transform", isOpen && "rotate-180")} />
                      </button>
                    </h2>
                    {isOpen && (
                      <div id={panelId} className="flex flex-col gap-5 px-4 pb-6">
                        <BrandSizes brand={brand} onNavigate={close} />
                        <BrandNewest brand={brand} onNavigate={close} layout="row" />
                        <ShopAllLink brand={brand} onNavigate={close} />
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
            {signedIn ? (
              <Link href="/cart" onClick={close} className="flex h-11 flex-1 items-center justify-center border border-ink bg-paper text-sm font-bold">
                Your bag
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
    </>
  );
};

MobileMenu.propTypes = {
  brands: PropTypes.arrayOf(BrandShape).isRequired,
  store: PropTypes.object.isRequired,
  signedIn: PropTypes.bool,
};

export default MobileMenu;
