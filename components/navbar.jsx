"use client";
import { useRef } from "react";
import Link from "next/link";
import { SignInButton, UserButton, useAuth } from "@clerk/nextjs";
import { Package } from "lucide-react";
import PropTypes from "prop-types";

import StoreLogo from "@/components/store-logo";
import BrandMenu from "@/components/brand-nav/brand-menu";
import MobileMenu from "@/components/brand-nav/mobile-menu";
import Container from "@/components/ui/container";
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
        <div className="flex h-16 items-center gap-3 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-6">
          <div className="flex min-w-0 items-center gap-3">
            <MobileMenu brands={brands} store={store} signedIn={Boolean(userId)} />
            <Link href="/" aria-label={`${store.name} home`} className="flex min-w-0 shrink items-center">
              <StoreLogo store={store} compact priority className="max-w-[46vw] sm:max-w-[18rem]" />
            </Link>
          </div>

          <BrandMenu brands={brands} />

          {/* Search, then the account (avatar first, or Sign in), then plain heart and bag icons. */}
          <div className="ml-auto flex shrink-0 items-center justify-end gap-1 sm:gap-2">
            <div className="md:mr-2">
              <SearchPanel categories={categories} store={store} />
            </div>
            {/* Filled once Clerk knows who this is. Until then the slot holds the Sign in button's width so
                nothing shifts; from tablet width up it keeps that width, with the avatar centred in it. On
                phones a signed-in shopper only gets the avatar, so the hold ends once Clerk has loaded
                (otherwise it leaves a gap before the avatar). Orders is in the avatar's menu. */}
            <div className={cn("flex items-center justify-center sm:min-w-[5.25rem]", !isLoaded && "min-w-[5.25rem]")}>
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
                  <button type="button" className="h-10 border border-ink bg-paper px-4 text-sm font-bold hover:bg-ink hover:text-paper">
                    Sign in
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
