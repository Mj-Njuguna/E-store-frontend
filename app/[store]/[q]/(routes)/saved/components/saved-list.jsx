"use client";

import { useState } from "react";
import { SignInButton, useAuth } from "@clerk/nextjs";
import { Check } from "lucide-react";
import PropTypes from "prop-types";

import NoResults from "@/components/ui/no-results";
import ProductCard from "@/components/ui/product-card";
import Skeleton from "@/components/ui/skeleton";
import useIsMounted from "@/hooks/use-is-mounted";
import { useSavedSize } from "@/hooks/use-my-size";
import useSaved, { selectSavedCount } from "@/hooks/use-saved";
import useSavedProducts from "@/hooks/use-saved-products";
import { useWords } from "@/hooks/use-template";
import { formatKES } from "@/lib/format";
import { markerOf } from "@/lib/saved-markers";
import { cn } from "@/lib/utils";
import { sizesInStock } from "@/lib/variants";

/** The line under a card: what changed since it was saved. */
const MarkerNote = ({ marker }) => {
  if (marker.kind === "drop") {
    return (
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="bg-box px-2 py-0.5 font-bold text-on-box">Price dropped</span>
        <span className="text-graphite">
          was <s>{formatKES(marker.was)}</s>
        </span>
      </p>
    );
  }
  if (marker.kind === "back") {
    return (
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="bg-ink px-2 py-0.5 font-bold text-paper">Back in stock</span>
        <span className="text-graphite">sold out when you saved it</span>
      </p>
    );
  }
  return (
    <p className="text-graphite">
      {marker.stillSold ? "Still sold out." : "Sold out since you saved it."} It stays here in case it&apos;s back.
    </p>
  );
};
MarkerNote.propTypes = { marker: PropTypes.object.isRequired };

/** A saved product the shop no longer sells: its name and a way to clear it. */
const GoneCard = ({ item }) => {
  const remove = useSaved((s) => s.remove);
  const w = useWords();
  return (
    <article className="flex flex-col border border-dashed border-graphite">
      <div aria-hidden="true" className="aspect-square bg-[repeating-linear-gradient(135deg,rgb(var(--c-rule))_0_10px,rgb(var(--c-canvas))_10px_20px)]" />
      <div className="flex flex-1 flex-col px-3 pb-3 pt-3">
        <h2 className="product-name text-[0.9375rem] font-bold leading-snug text-graphite">{item.name || `A saved ${w.item}`}</h2>
        <p className="mt-1 text-[0.8125rem] text-graphite">No longer sold here.</p>
        <button
          type="button"
          onClick={() => remove(item.productId)}
          className="mt-3 h-10 border border-ink bg-paper text-sm font-bold hover:bg-ink hover:text-paper"
        >
          Remove<span className="sr-only"> {item.name}</span>
        </button>
      </div>
    </article>
  );
};
GoneCard.propTypes = { item: PropTypes.object.isRequired };

const GRID = "grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4";

/**
 * The Saved page's content: heading, the signed-out note, the your-size
 * filter and the grid. Hearts on the cards remove; the + adds to the bag
 * (a saved item stays until it's bought).
 */
const SavedList = () => {
  const w = useWords();
  const mounted = useIsMounted();
  const { isLoaded, isSignedIn } = useAuth();
  const count = useSaved(selectSavedCount);
  const { status, rows } = useSavedProducts();
  const mySize = useSavedSize();
  const [onlyMine, setOnlyMine] = useState(false);
  const canFilter = Boolean(mySize) && !w.simple;
  const sizeText = w.shoe ? `EU ${mySize}` : mySize;

  const heading = (
    <h1 className="width-extra text-[2.375rem] font-black leading-none tracking-tight sm:text-display-md">
      Saved {w.items}
      {mounted && count > 0 && <span className="ml-3 align-middle text-base font-normal tracking-normal text-graphite sm:text-xl">{w.count(count)}</span>}
    </h1>
  );

  // The list lives in this browser (and the account), so it shows after mount; hold the page's height until then.
  if (!mounted) {
    return (
      <>
        {heading}
        <div aria-hidden="true" className="mt-8 h-[28rem]" />
      </>
    );
  }

  if (count === 0) {
    return (
      <>
        {heading}
        <div className="mt-8">
          <NoResults
            bare
            title="Nothing saved yet."
            body={`Tap the heart on any ${w.item} to keep it here.`}
            actionHref="/"
            actionLabel={w.simple ? `Shop ${w.items}` : `Shop ${w.items} in my size`}
          />
        </div>
      </>
    );
  }

  const shown = onlyMine && canFilter ? rows.filter((r) => r.product && sizesInStock(r.product).includes(mySize)) : rows;

  return (
    <>
      {heading}

      {isLoaded && !isSignedIn && (
        <div className="mt-6 flex flex-col gap-3 border border-ink bg-paper px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[0.9375rem]">
            Saved on this device. <b>Sign in to keep them on every device.</b>
          </p>
          <SignInButton mode="modal">
            <button type="button" className="h-10 shrink-0 border border-ink bg-paper px-4 text-sm font-bold hover:bg-ink hover:text-paper">
              Sign in
            </button>
          </SignInButton>
        </div>
      )}

      <div className="mt-6 flex items-center justify-between gap-3 border-t-2 border-ink pt-4">
        <p className="text-[0.9375rem] text-graphite">Newest saved first</p>
        {canFilter && (
          <button
            type="button"
            aria-pressed={onlyMine}
            onClick={() => setOnlyMine((v) => !v)}
            className={cn(
              "inline-flex h-10 items-center gap-2 rounded-full border border-ink px-4 text-sm font-bold transition-colors",
              onlyMine ? "bg-ink text-paper hover:bg-box hover:text-on-box" : "bg-paper hover:bg-box hover:text-on-box"
            )}
          >
            {onlyMine ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : <span aria-hidden="true" className="h-2 w-2 rounded-full bg-box" />}
            Only my size, {sizeText}
          </button>
        )}
      </div>

      {status === "error" && rows.length === 0 ? (
        <p className="mt-6 text-graphite">Your saved {w.items} couldn&apos;t be loaded. Refresh to try again.</p>
      ) : status === "loading" && rows.length === 0 ? (
        <ul className={cn(GRID, "mt-4")} aria-busy="true">
          {Array.from({ length: Math.min(count, 4) }, (_, i) => (
            <li key={i}><Skeleton className="aspect-[4/5] w-full" /></li>
          ))}
        </ul>
      ) : shown.length === 0 ? (
        <div className="mt-6 border border-dashed border-ink px-6 py-10">
          <p className="width-wide text-xl font-black">None of your saved {w.items} come in {sizeText} right now.</p>
          <button type="button" onClick={() => setOnlyMine(false)} className="mt-4 h-10 border border-ink bg-paper px-4 text-sm font-bold hover:bg-ink hover:text-paper">
            Show all saved {w.items}
          </button>
        </div>
      ) : (
        <ul className={cn(GRID, "mt-4")}>
          {shown.map(({ item, product }, i) => {
            const marker = markerOf(item, product);
            return (
              <li key={item.productId}>
                {product ? (
                  <ProductCard data={product} priority={i < 2} note={marker ? <MarkerNote marker={marker} /> : null} />
                ) : (
                  <GoneCard item={item} />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
};

export default SavedList;
