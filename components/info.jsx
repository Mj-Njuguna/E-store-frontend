"use client";

import Link from "next/link";
import { Check, AlertTriangle } from "lucide-react";

import BoxLabel from "@/components/ui/box-label";
import Button from "@/components/ui/button";
import useCart from "@/hooks/use-cart";
import useMySize from "@/hooks/use-my-size";
import { euSize, formatKES } from "@/lib/format";
import { ProductPropType } from "@/types";

/**
 * Product details and the add-to-bag action. Checks the pair against the
 * shopper's saved size, since every listing is a single size.
 */
const Info = ({ data }) => {
  const addItem = useCart((state) => state.addItem);
  const mySize = useMySize((state) => state.size);
  const pairSize = euSize(data.size);
  // Archived pairs are sold (or withdrawn by the store); they can't be bought.
  const unavailable = Boolean(data.isArchived || data.isSold);

  return (
    <div>
      <p className="font-semibold capitalize text-graphite">{data.category?.name}</p>
      <h1 className="product-name width-extra mt-2 text-display-md font-black">{data.name}</h1>
      <p className="width-wide tabular mt-4 text-3xl font-black">{formatKES(data.price)}</p>

      <BoxLabel size={data.size} color={data.color} large className="mt-8" />

      <div className="mt-4 min-h-[1.5rem] text-[0.9375rem]" aria-live="polite">
        {mySize && mySize === pairSize && (
          <p className="flex items-center gap-2 font-semibold">
            <Check size={18} className="text-mpesa" aria-hidden="true" />
            Fits your size, EU {mySize}.
          </p>
        )}
        {mySize && mySize !== pairSize && (
          <p className="flex items-start gap-2">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-box" aria-hidden="true" />
            <span>
              This pair is EU {pairSize}. Your saved size is EU {mySize}.{" "}
              <Link href="/" className="font-semibold underline underline-offset-4">See pairs in EU {mySize}</Link>
            </span>
          </p>
        )}
        {!mySize && (
          <p className="text-graphite">
            This listing is one pair in EU {pairSize}.{" "}
            <Link href="/" className="font-semibold text-ink underline underline-offset-4">Find pairs in your size</Link>
          </p>
        )}
      </div>

      {unavailable ? (
        <div className="mt-8 border border-ink bg-ink px-5 py-4 text-paper">
          <p className="font-bold">This pair is no longer available.</p>
          <p className="mt-1 text-paper/70">It has sold. Similar pairs from this brand are below.</p>
        </div>
      ) : (
        <>
          <Button onClick={() => addItem(data)} className="mt-8 hidden w-full sm:flex">
            Add to bag
          </Button>
          <p className="mt-3 hidden text-sm text-graphite sm:block">
            Pay with M-Pesa at checkout. You confirm the payment on your phone with your PIN.
          </p>
        </>
      )}

      {/* Mobile: the action stays in reach while scrolling */}
      {!unavailable && <div className="fixed inset-x-0 bottom-0 z-20 flex items-center gap-3 border-t border-ink bg-paper px-4 py-3 sm:hidden">
        <div className="min-w-0 flex-1">
          <p className="product-name truncate text-sm font-bold">{data.name}</p>
          <p className="tabular text-sm">{formatKES(data.price)} <span className="ml-2 text-graphite">EU {pairSize}</span></p>
        </div>
        <Button onClick={() => addItem(data)} className="px-5 py-3">Add to bag</Button>
      </div>}
    </div>
  );
};

Info.propTypes = {
  data: ProductPropType.isRequired,
};

export default Info;
