"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Check } from "lucide-react";
import PropTypes from "prop-types";

import ProductLabel from "@/components/ui/product-label";
import Button from "@/components/ui/button";
import SaveButton from "@/components/ui/save-button";
import useCart from "@/hooks/use-cart";
import { useSavedSize } from "@/hooks/use-my-size";
import { euSize, formatKES, localSize } from "@/lib/format";
import { cn } from "@/lib/utils";
import { LOW_STOCK, defaultVariant, variantsOf } from "@/lib/variants";
import { ProductPropType } from "@/types";
import useShop from "@/hooks/use-shop";
import { useWords } from "@/hooks/use-template";

/**
 * Size picker, size label, fit note and add to bag (the name and price are in
 * ProductHeading). Every size shows whether it's in stock; the shopper's saved
 * size is picked for them when it's in stock. The page can be a cached copy,
 * so availability is also checked live.
 */
const Info = ({ data, className }) => {
  const addItem = useCart((state) => state.addItem);
  const mySize = useSavedSize();
  const [live, setLive] = useState(null);
  const product = live ?? data;
  const variants = useMemo(() => variantsOf(product), [product]);
  const [selectedId, setSelectedId] = useState(null);
  const [needSize, setNeedSize] = useState(false);
  const pickerRef = useRef(null);
  const w = useWords();
  // What shoppers pick: "EU size", "size" or "option".
  const sizeNoun = w.shoe ? "EU size" : w.sizeLabel.toLowerCase();
  const nameOf = (size) => (w.shoe ? euSize(size) : size?.name ?? euSize(size));

  // Live availability (the page may predate a sale).
  useEffect(() => {
    if (data.isArchived) return undefined;
    const controller = new AbortController();
    fetch(`${useShop.getState().apiBase}/products/${data.id}`, { cache: "no-store", signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((fresh) => fresh?.id === data.id && setLive(fresh))
      .catch(() => {});
    return () => controller.abort();
  }, [data.id, data.isArchived]);

  // Preselect the saved size (or the only size in stock) once we know it.
  useEffect(() => {
    if (selectedId && variants.some((v) => v.id === selectedId && v.available > 0)) return;
    setSelectedId(defaultVariant(product, mySize)?.id ?? null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variants, mySize]);

  const selected = variants.find((v) => v.id === selectedId && v.available > 0) ?? null;
  const unavailable = Boolean(product.isArchived) || !variants.some((v) => v.available > 0);
  const mine = mySize ? variants.find((v) => euSize(v.size) === mySize) : null;
  const shownSize = selected?.size ?? mine?.size ?? variants.find((v) => v.available > 0)?.size ?? variants[0]?.size;
  const basePrice = Number(product.price);
  // "One size" products have nothing to pick: the only option is chosen for the shopper.
  const hidePicker = w.simple && variants.length <= 1;
  const showSaved = Boolean(mySize) && !w.simple;

  const add = () => {
    if (!selected) {
      setNeedSize(true);
      pickerRef.current?.querySelector("button:not(:disabled)")?.focus();
      pickerRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    setNeedSize(false);
    addItem(product, selected);
  };

  const addLabel = selected ? `Add to bag, ${formatKES(selected.price)}` : "Add to bag";

  return (
    <div className={className}>
      {/* Until a size is chosen, the label shows the range in stock. */}
      <ProductLabel
        size={shownSize}
        sizes={selected ? undefined : variants.filter((v) => v.available > 0).map((v) => euSize(v.size))}
        color={product.color}
        large
      />

      <div className="mt-4 min-h-[1.5rem] text-[0.9375rem]" aria-live="polite">
        {showSaved && mine?.available > 0 && (
          <p className="flex items-center gap-2 font-semibold">
            <Check size={18} className="text-mpesa" aria-hidden="true" />
            Your size, {w.size(mySize)}, is in stock.
          </p>
        )}
        {showSaved && !(mine?.available > 0) && !unavailable && (
          <p className="flex items-start gap-2">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-box" aria-hidden="true" />
            <span>
              Your saved size, {w.size(mySize)}, isn&apos;t in stock.{" "}
              <Link href={`/?size=${encodeURIComponent(mySize)}`} className="font-semibold underline underline-offset-4">See {w.items} in {w.size(mySize)}</Link>
            </span>
          </p>
        )}
        {!showSaved && !unavailable && !hidePicker && <p className="text-graphite">Choose your {sizeNoun} below.</p>}
      </div>

      {!unavailable && !hidePicker && (
        <fieldset className="mt-6" ref={pickerRef}>
          <div className="flex items-baseline justify-between gap-4">
            <legend className="font-bold">Select {sizeNoun}</legend>
            <span className="text-sm text-graphite">
              {variants.filter((v) => v.available > 0).length} of {variants.length} in stock
            </span>
          </div>
          <div role="radiogroup" aria-label={sizeNoun} className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">
            {variants.map((v) => {
              const eu = euSize(v.size);
              const soldOut = v.available <= 0;
              const isSelected = selected?.id === v.id;
              const low = !soldOut && v.available <= LOW_STOCK;
              return (
                <button
                  key={v.id ?? eu}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={soldOut}
                  onClick={() => {
                    setSelectedId(v.id);
                    setNeedSize(false);
                  }}
                  aria-label={`${w.shoe ? `EU ${eu}${localSize(v.size) ? `, ${localSize(v.size)}` : ""}` : nameOf(v.size)}${soldOut ? ", sold out" : low ? `, ${v.available} left` : ""}${eu === mySize ? ", your size" : ""}`}
                  className={cn(
                    "relative flex h-16 flex-col items-center justify-center border transition-colors",
                    isSelected ? "border-ink bg-ink text-paper" : "border-ink bg-paper hover:bg-concrete",
                    soldOut && "cursor-not-allowed border-ink/25 bg-transparent text-graphite/60 hover:bg-transparent",
                    needSize && !soldOut && !isSelected && "border-box"
                  )}
                >
                  <span className={cn("width-wide tabular text-lg font-black leading-none", soldOut && "line-through")}>{nameOf(v.size)}</span>
                  <span className={cn("mt-1 text-[0.6875rem] leading-none", isSelected ? "text-paper/75" : low ? "font-bold text-box" : "text-graphite")}>
                    {soldOut ? "Sold out" : low ? `${v.available} left` : (w.shoe && localSize(v.size)) || " "}
                  </span>
                  {showSaved && eu === mySize && (
                    <span aria-hidden="true" className={cn("absolute right-1 top-1 h-1.5 w-1.5 rounded-full", isSelected ? "bg-paper" : "bg-box")} />
                  )}
                </button>
              );
            })}
          </div>
          <div className="mt-3 min-h-[1.25rem] text-sm" aria-live="polite">
            {needSize && !selected && <p className="font-semibold text-ink">Choose a {w.shoe ? "size" : sizeNoun} first.</p>}
            {selected && selected.available <= LOW_STOCK && (
              <p className="font-semibold">
                Only {selected.available} left in {w.shoe ? `EU ${euSize(selected.size)}` : nameOf(selected.size)}.
              </p>
            )}
            {selected && Number(selected.price) !== basePrice && (
              <p className="text-graphite">{w.shoe ? `EU ${euSize(selected.size)}` : nameOf(selected.size)} is {formatKES(selected.price)}.</p>
            )}
            {showSaved && <p className="mt-1 flex items-center gap-1.5 text-graphite"><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-box" /> Your saved size</p>}
          </div>
        </fieldset>
      )}

      {unavailable ? (
        <>
          <div className="mt-8 border border-ink bg-ink px-5 py-4 text-paper">
            <p className="font-bold">This {w.item} is no longer available.</p>
            <p className="mt-1 text-paper/70">{w.simple ? "It has sold out." : `Every ${w.shoe ? "size" : sizeNoun} has sold.`} Similar {w.items} from this {w.group} are below.</p>
          </div>
          {/* Sold out, not removed: worth saving, the Saved page marks it when it's back. */}
          {!product.isArchived && (
            <>
              <SaveButton product={product} shape="wide" className="mt-2" />
              <p className="mt-2.5 text-sm text-graphite">Saved {w.items} are marked when they&apos;re back in stock.</p>
            </>
          )}
        </>
      ) : (
        <>
          <div className="mt-6 hidden gap-2 sm:flex">
            <Button onClick={add} className="min-w-0 flex-1">
              {addLabel}
            </Button>
            <SaveButton product={product} shape="square" />
          </div>
          <p className="mt-3 hidden text-sm text-graphite sm:block">
            Pay with M-Pesa at checkout. You confirm the payment on your phone with your PIN.
          </p>
        </>
      )}

      {/* Phones: the action stays in reach while scrolling */}
      {!unavailable && (
        <div className="fixed inset-x-0 bottom-0 z-20 flex items-center gap-2 border-t border-ink bg-paper px-4 py-3 sm:hidden">
          <div className="min-w-0 flex-1">
            <p className="product-name truncate text-sm font-bold">{product.name}</p>
            <p className="tabular text-sm">
              {formatKES(selected?.price ?? product.price)}
              <span className="ml-2 text-graphite">{hidePicker ? "" : selected ? (w.shoe ? `EU ${euSize(selected.size)}` : nameOf(selected.size)) : `Choose a ${w.shoe ? "size" : sizeNoun}`}</span>
            </p>
          </div>
          <SaveButton product={product} shape="bar" className="shrink-0" />
          <Button onClick={add} className="px-5 py-3">Add to bag</Button>
        </div>
      )}
    </div>
  );
};

Info.propTypes = {
  data: ProductPropType.isRequired,
  className: PropTypes.string,
};

export default Info;
