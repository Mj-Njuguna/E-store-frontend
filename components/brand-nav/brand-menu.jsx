"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import PropTypes from "prop-types";

import { BrandNewest, BrandShape, BrandSizes, ShopAllLink, pairs } from "@/components/brand-nav/brand-panel";
import { cn } from "@/lib/utils";

const OPEN_DELAY = 120;
const CLOSE_DELAY = 220;

/**
 * Desktop brand navigation. Each brand opens a panel under the header with
 * its sizes in stock, newest pairs and a link to the full brand page.
 * Opens on click (or Enter/Space), and on hover for mouse users.
 * The panel is positioned against the sticky <header>, so it spans the page.
 */
const BrandMenu = ({ brands }) => {
  const [openId, setOpenId] = useState(null);
  const pathname = usePathname();
  const rootRef = useRef(null);
  const timer = useRef(null);
  const buttons = useRef({});
  const baseId = useId();

  const clear = () => clearTimeout(timer.current);
  const later = (fn, ms) => {
    clear();
    timer.current = setTimeout(fn, ms);
  };
  const close = useCallback(() => {
    clear();
    setOpenId(null);
  }, []);

  // Close on navigation, outside click and Escape.
  useEffect(close, [pathname, close]);
  useEffect(() => {
    if (!openId) return undefined;
    const onDown = (e) => rootRef.current && !rootRef.current.contains(e.target) && close();
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      buttons.current[openId]?.focus();
      close();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [openId, close]);
  useEffect(() => clear, []);

  const open = brands.find((b) => b.id === openId);
  const mouse = (e) => e.pointerType === "mouse";

  return (
    <div ref={rootRef} className="hidden self-stretch lg:flex" onPointerLeave={(e) => mouse(e) && later(close, CLOSE_DELAY)}>
      <nav aria-label="Brands" className="flex items-stretch">
        <ul className="flex items-stretch">
          {brands.map((brand) => {
            const active = pathname === `/category/${brand.id}`;
            const expanded = openId === brand.id;
            return (
              <li key={brand.id} className="flex">
                <button
                  ref={(el) => (buttons.current[brand.id] = el)}
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={`${baseId}-panel`}
                  onClick={() => (expanded ? close() : (clear(), setOpenId(brand.id)))}
                  onPointerEnter={(e) => mouse(e) && later(() => setOpenId(brand.id), openId ? 0 : OPEN_DELAY)}
                  className={cn(
                    "relative -mb-px flex items-center gap-1.5 border-x px-3 text-[0.9375rem] font-semibold capitalize transition-colors",
                    expanded ? "border-ink bg-paper text-ink" : "border-transparent text-graphite hover:text-ink",
                    active && !expanded && "text-ink underline decoration-2 underline-offset-[6px]"
                  )}
                >
                  {brand.name}
                  <ChevronDown size={14} strokeWidth={2.5} aria-hidden="true" className={cn("transition-transform", expanded && "rotate-180")} />
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {open && (
        <div
          id={`${baseId}-panel`}
          role="region"
          aria-label={`${open.name} pairs`}
          onPointerEnter={(e) => mouse(e) && clear()}
          className="absolute inset-x-0 top-full z-40 border-b-2 border-ink bg-paper shadow-[0_24px_0_0_rgba(0,0,0,0.12)]"
        >
          <div className="mx-auto grid w-full max-w-page grid-cols-[19rem_1fr] px-10">
            <div className="flex flex-col gap-6 border-r border-ink/20 py-8 pr-10">
              <div>
                <p className="width-extra text-[3rem] font-black capitalize leading-[0.95] tracking-tight">{open.name}</p>
                <p className="mt-2 text-graphite">{pairs(open.total)}, each one of a kind</p>
              </div>
              <BrandSizes brand={open} onNavigate={close} />
              <ShopAllLink brand={open} onNavigate={close} className="mt-auto" />
            </div>
            <div className="py-8 pl-10">
              {open.newest.length > 0 ? (
                <BrandNewest brand={open} onNavigate={close} />
              ) : (
                <p className="text-graphite">
                  No <span className="capitalize">{open.name}</span> pairs right now.{" "}
                  <Link href="/" onClick={close} className="font-bold text-ink underline">
                    Shop every brand by size
                  </Link>
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

BrandMenu.propTypes = { brands: PropTypes.arrayOf(BrandShape).isRequired };

export default BrandMenu;
