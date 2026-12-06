"use client";
import { useRef } from "react";
import Link from "next/link";
import { SignInButton, UserButton, useAuth } from "@clerk/nextjs";
import { Package, User } from "lucide-react";
import PropTypes from "prop-types";

import StoreLogo from "@/components/store-logo";
import BrandMenu from "@/components/brand-nav/brand-menu";
import MobileMenu from "@/components/brand-nav/mobile-menu";
import Container from "@/components/ui/container";
import { headerIconClass } from "@/components/ui/header-icon";
import NavbarActions from "@/components/navbar-actions";
import NavbarSaved from "@/components/navbar-saved";
import SearchPanel from "@/components/search/search-panel";
import useHideOnScroll from "@/hooks/use-hide-on-scroll";
import { cn } from "@/lib/utils";

const Navbar = ({ categories, brands, store }) => {
  const headerRef = useRef(null);
  useHideOnScroll(headerRef);
  // Read in the browser, so the server-rendered page is the same for everyone (and cacheable).
  // (SignedIn/SignedOut would do the same but pull Clerk's whole component set into the bundle.)
  const { isLoaded, userId } = useAuth();

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-30 border-b border-ink bg-concrete/95 backdrop-blur transition-transform duration-300 ease-out supports-[backdrop-filter]:bg-concrete/80 motion-reduce:transition-none [html[data-nav=hidden]_&]:-translate-y-full"
    >
      <Container>
        {/* Logo left, sections centred, search and account right (Nike's layout, our look). */}
        <div className="flex h-16 items-center gap-2 sm:gap-3 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-6">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
            <MobileMenu brands={brands} store={store} signedIn={Boolean(userId)} />
            <Link href="/" aria-label={`${store.name} home`} className="flex min-w-0 shrink items-center">
              <StoreLogo store={store} compact fluid priority className="max-w-[46vw] sm:max-w-[18rem]" />
            </Link>
          </div>

          <BrandMenu brands={brands} />

          {/* Search, then the account (avatar first, or Sign in), then plain heart and bag icons.
              On phones the icons sit edge to edge (their 44px boxes keep the spacing) and Sign in is an
              icon, so the whole shop name fits beside them. */}
          <div className="ml-auto flex shrink-0 items-center justify-end sm:gap-2">
            <div className="md:mr-2">
              <SearchPanel categories={categories} store={store} />
            </div>
            {/* Filled once Clerk knows who this is. Until then the slot holds the Sign in button's width so
                nothing shifts; from tablet width up it keeps that width, with the avatar centred in it. On
                phones a signed-in shopper only gets the avatar, so the hold ends once Clerk has loaded
                (otherwise it leaves a gap before the avatar). Orders is in the avatar's menu. */}
            <div className={cn("flex items-center justify-center sm:min-w-[5.25rem]", !isLoaded && "min-w-[2.75rem]")}>
              {isLoaded && userId && (
                <div className="flex h-11 items-center px-1.5">
                  <UserButton afterSignOutUrl="/">
                    <UserButton.MenuItems>
                      <UserButton.Link label="Your orders" labelIcon={<Package size={16} aria-hidden="true" />} href="/orders" />
                      <UserButton.Action label="manageAccount" />
                      <UserButton.Action label="signOut" />
                    </UserButton.MenuItems>
                  </UserButton>
                </div>
              )}
              {isLoaded && !userId && (
                <SignInButton mode="modal">
                  <button
                    type="button"
                    className={cn(
                      headerIconClass,
                      "sm:h-10 sm:w-auto sm:border sm:border-ink sm:bg-paper sm:px-4 sm:text-sm sm:font-bold sm:hover:bg-ink sm:hover:text-paper sm:hover:opacity-100"
                    )}
                  >
                    <User size={22} strokeWidth={2} aria-hidden="true" className="sm:hidden" />
                    <span className="sr-only sm:not-sr-only">Sign in</span>
                  </button>
                </SignInButton>
              )}
            </div>
            <NavbarSaved />
            <NavbarActions />
          </div>
        </div>
      </Container>
    </header>
  );
};

Navbar.propTypes = {
  categories: PropTypes.array.isRequired,
  brands: PropTypes.array.isRequired,
  store: PropTypes.object.isRequired,
};

export default Navbar;
