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
import SearchBox from "@/components/search/search-box";
import useHideOnScroll from "@/hooks/use-hide-on-scroll";
import MobileSearch from "@/components/search/mobile-search";

const Navbar = ({ userId, categories, brands, store }) => {
  const headerRef = useRef(null);
  useHideOnScroll(headerRef);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-30 border-b border-ink bg-concrete/95 backdrop-blur transition-transform duration-300 ease-out supports-[backdrop-filter]:bg-concrete/80 motion-reduce:transition-none [html[data-nav=hidden]_&]:-translate-y-full"
    >
      <Container>
        <div className="flex h-16 items-center gap-3 lg:gap-8">
          <MobileMenu brands={brands} store={store} signedIn={Boolean(userId)} />
          <Link href="/" aria-label={`${store.name} home`} className="flex min-w-0 shrink items-center">
            <StoreLogo store={store} compact priority className="max-w-[46vw] sm:max-w-[18rem]" />
          </Link>

          <BrandMenu brands={brands} />

          <div className="mx-auto hidden w-full max-w-xl md:block">
            <SearchBox categories={categories} />
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-3 md:ml-0">
            <MobileSearch categories={categories} />
            {userId ? (
              <UserButton afterSignOutUrl="/" />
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
