"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, AlertTriangle } from "lucide-react";

import BoxLabel from "@/components/ui/box-label";
import Button from "@/components/ui/button";
import useCart from "@/hooks/use-cart";
import useMySize from "@/hooks/use-my-size";
import { euSize, formatKES } from "@/lib/format";
import PropTypes from "prop-types";

import { ProductPropType } from "@/types";

/**
 * Size label, fit check and the add-to-bag action (the name and price are in ProductHeading). Checks the pair against the
 * shopper's saved size, since every listing is a single size.
 */
const Info = ({ data, className }) => {
  const addItem = useCart((state) => state.addItem);
  const mySize = useMySize((state) => state.size);
  const pairSize = euSize(data.size);
  // Archived pairs are sold (or withdrawn by the store); they can't be bought.
  // The page may be a cached copy from before a sale, so check live too.
  const [soldSince, setSoldSince] = useState(false);
  useEffect(() => {
    if (data.isArchived || data.isSold) return undefined;
    const controller = new AbortController();
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/products/${data.id}`, { cache: "no-store", signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((live) => live?.isArchived && setSoldSince(true))
      .catch(() => {});
    return () => controller.abort();
  }, [data.id, data.isArchived, data.isSold]);
  const unavailable = Boolean(data.isArchived || data.isSold || soldSince);

  return (
    <div className={className}>
      <BoxLabel size={data.size} color={data.color} large />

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
  className: PropTypes.string,
};

export default Info;
