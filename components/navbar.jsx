"use client";
import Link from "next/link";
import { Search } from "lucide-react";
import { SignInButton, UserButton } from "@clerk/nextjs";
import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import PropTypes from "prop-types";

import Container from "@/components/ui/container";
import NavbarActions from "@/components/navbar-actions";
import SearchSuggestions from "@/components/ui/search-suggestions";
import { cn } from "@/lib/utils";

const DEBOUNCE_MS = 400;
const MIN_QUERY_LENGTH = 2;

const Navbar = ({ userId, categories }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const searchRef = useRef(null);
  const debounceTimer = useRef(null);

  // Read the query from the URL on mount only (avoids useSearchParams suspense).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("query");
    if (q) setSearchQuery(q);
  }, []);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setIsFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchSuggestions = async (query) => {
    setIsLoading(true);
    try {
      let products = [];

      // Try dedicated search endpoint first
      try {
        const searchRes = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/products/search?query=${encodeURIComponent(query)}`,
          { signal: AbortSignal.timeout(4000) }
        );
        if (searchRes.ok) {
          const data = await searchRes.json();
          if (Array.isArray(data) && data.length > 0) products = data;
        }
      } catch {
        // endpoint doesn't exist, fall through
      }

      // Fallback: fetch all products and match every keyword against name or brand
      if (products.length === 0) {
        const allRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products`);
        if (allRes.ok) {
          const all = await allRes.json();
          if (Array.isArray(all)) {
            const keywords = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
            products = all.filter((p) => {
              const name = p.name?.toLowerCase() ?? "";
              const category = p.category?.name?.toLowerCase() ?? "";
              return keywords.every((kw) => name.includes(kw) || category.includes(kw));
            });
          }
        }
      }

      setSuggestions(products.slice(0, 6));
    } catch {
      setSuggestions([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    clearTimeout(debounceTimer.current);

    if (query.length < MIN_QUERY_LENGTH) {
      setSuggestions([]);
      return;
    }

    debounceTimer.current = setTimeout(() => fetchSuggestions(query), DEBOUNCE_MS);
  };

  const submitSearch = (query) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setSuggestions([]);
    setIsFocused(false);
    clearTimeout(debounceTimer.current);
    router.push(`/search?query=${encodeURIComponent(trimmed)}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      setIsFocused(false);
      setSuggestions([]);
    }
  };

  const onSearch = (e) => {
    e.preventDefault();
    submitSearch(searchQuery);
  };

  const handleSuggestionSelect = (name, productId) => {
    setSearchQuery(name);
    setSuggestions([]);
    setIsFocused(false);
    clearTimeout(debounceTimer.current);
    router.push(`/product/${productId}`);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-ink bg-concrete/95 backdrop-blur supports-[backdrop-filter]:bg-concrete/80">
      <Container>
        <div className="flex h-16 items-center gap-4 lg:gap-8">
          <Link href="/" className="width-extra shrink-0 text-xl font-black tracking-tight">
            E-Shop
          </Link>

          <nav aria-label="Brands" className="hidden items-center gap-6 md:flex">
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

          <div ref={searchRef} className="relative ml-auto hidden w-full max-w-md sm:block">
            <form onSubmit={onSearch} role="search">
              <label htmlFor="site-search" className="sr-only">Search sneakers</label>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-graphite" aria-hidden="true" />
              <input
                id="site-search"
                type="search"
                value={searchQuery}
                onChange={handleSearchChange}
                onFocus={() => setIsFocused(true)}
                onKeyDown={handleKeyDown}
                autoComplete="off"
                className={cn(
                  "h-10 w-full border border-ink bg-paper pl-9 pr-3 text-[0.9375rem] placeholder:text-graphite focus:outline-none focus-visible:outline-box",
                  isLoading && "bg-paper/70"
                )}
                placeholder="Search Jordan, Samba, Gazelle"
              />
            </form>
            <SearchSuggestions
              suggestions={suggestions}
              isVisible={isFocused}
              searchQuery={searchQuery}
              isLoading={isLoading}
              onSelect={handleSuggestionSelect}
              onSubmit={() => submitSearch(searchQuery)}
            />
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-3 sm:ml-0">
            <Link href="/search" className="flex h-10 w-10 items-center justify-center border border-ink bg-paper sm:hidden" aria-label="Search">
              <Search size={18} />
            </Link>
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

        {/* Brands scroll horizontally on small screens */}
        <nav aria-label="Brands" className="-mx-4 flex gap-5 overflow-x-auto border-t border-ink/15 px-4 py-2.5 md:hidden">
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
};

export default Navbar;
