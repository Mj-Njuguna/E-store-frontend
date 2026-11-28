"use client";
import Link from "next/link";
import { SignInButton, UserButton } from "@clerk/nextjs";
import { usePathname } from "next/navigation";
import PropTypes from "prop-types";

import StoreLogo from "@/components/store-logo";
import Container from "@/components/ui/container";
import NavbarActions from "@/components/navbar-actions";
import SearchBox from "@/components/search/search-box";
import MobileSearch from "@/components/search/mobile-search";
import { cn } from "@/lib/utils";

const Navbar = ({ userId, categories, store }) => {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-ink bg-concrete/95 backdrop-blur supports-[backdrop-filter]:bg-concrete/80">
      <Container>
        <div className="flex h-16 items-center gap-4 lg:gap-8">
          <Link href="/" aria-label={`${store.name} home`} className="flex min-w-0 shrink items-center">
            <StoreLogo store={store} compact priority className="max-w-[46vw] sm:max-w-[18rem]" />
          </Link>

          <nav aria-label="Brands" className="hidden items-center gap-6 lg:flex">
            {categories.map((category) => {
              const href = `/category/${category.id}`;
              const active = pathname === href;
              return (
                <Link
                  key={category.id}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "text-[0.9375rem] font-semibold capitalize underline-offset-[6px] hover:underline",
                    active ? "underline decoration-2" : "text-graphite hover:text-ink"
                  )}
                >
                  {category.name}
                </Link>
              );
            })}
          </nav>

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

        {/* Brands scroll horizontally below lg */}
        <nav aria-label="Brands" className="-mx-4 flex gap-5 overflow-x-auto border-t border-ink/15 px-4 py-2.5 lg:hidden">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/category/${category.id}`}
              className="shrink-0 text-sm font-semibold capitalize"
            >
              {category.name}
            </Link>
          ))}
        </nav>
      </Container>
    </header>
  );
};

Navbar.propTypes = {
  userId: PropTypes.string,
  categories: PropTypes.array.isRequired,
  store: PropTypes.object.isRequired,
};

export default Navbar;
