"use client";
import { useRef } from "react";
import Link from "next/link";
import { SignInButton, UserButton } from "@clerk/nextjs";
import PropTypes from "prop-types";

import StoreLogo from "@/components/store-logo";
import BrandMenu from "@/components/brand-nav/brand-menu";
import MobileMenu from "@/components/brand-nav/mobile-menu";
import Container from "@/components/ui/container";
import NavbarActions from "@/components/navbar-actions";
import SearchPanel from "@/components/search/search-panel";
import useHideOnScroll from "@/hooks/use-hide-on-scroll";

const Navbar = ({ userId, categories, brands, store }) => {
  const headerRef = useRef(null);
  useHideOnScroll(headerRef);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-30 border-b border-ink bg-concrete/95 backdrop-blur transition-transform duration-300 ease-out supports-[backdrop-filter]:bg-concrete/80 motion-reduce:transition-none [html[data-nav=hidden]_&]:-translate-y-full"
    >
      <Container>
        {/* Logo left, sections centred, search and account right (Nike's layout, our look). */}
        <div className="flex h-16 items-center gap-3 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-6">
          <div className="flex min-w-0 items-center gap-3">
            <MobileMenu brands={brands} store={store} signedIn={Boolean(userId)} />
            <Link href="/" aria-label={`${store.name} home`} className="flex min-w-0 shrink items-center">
              <StoreLogo store={store} compact priority className="max-w-[46vw] sm:max-w-[18rem]" />
            </Link>
          </div>

          <BrandMenu brands={brands} />

          <div className="ml-auto flex shrink-0 items-center justify-end gap-3">
            <SearchPanel categories={categories} store={store} />
            {userId ? (
              <>
                <Link href="/orders" className="hidden h-10 items-center px-1 text-sm font-bold hover:underline hover:underline-offset-4 sm:flex">
                  Orders
                </Link>
                <UserButton afterSignOutUrl="/" />
              </>
            ) : (
              <SignInButton mode="modal">
                <button type="button" className="h-10 border border-ink bg-paper px-4 text-sm font-bold hover:bg-ink hover:text-paper">
                  Sign in
                </button>
              </SignInButton>
            )}
            <NavbarActions />
          </div>
        </div>
      </Container>
    </header>
  );
};

Navbar.propTypes = {
  userId: PropTypes.string,
  categories: PropTypes.array.isRequired,
  brands: PropTypes.array.isRequired,
  store: PropTypes.object.isRequired,
};

export default Navbar;
