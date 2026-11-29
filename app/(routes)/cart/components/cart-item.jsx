"use client";

import Image from "next/image";
import Link from "next/link";
import { AlertTriangle, Check } from "lucide-react";

import BoxLabel from "@/components/ui/box-label";
import QuantityStepper from "@/components/ui/quantity-stepper";
import useCart, { lineKeyOf } from "@/hooks/use-cart";
import { useSavedSize } from "@/hooks/use-my-size";
import { euSize, formatKES, localSize, sentenceCase } from "@/lib/format";
import { ProductPropType } from "@/types";

/**
 * One pair in the bag, laid out like its shoebox end-label. Every listing is a
 * size of a product, with how many (capped by stock and the store's limit). If the shopper saved a
 * size, the row says whether this pair matches it, before they pay.
 */
const CartItem = ({ data }) => {
  const removeItem = useCart((state) => state.removeItem);
  const mySize = useSavedSize();
  const eu = euSize(data.size);
  const fits = mySize && eu === mySize;

  const fit = mySize && (
    <p className="flex items-center gap-2 text-sm">
      {fits ? (
        <>
          <Check size={16} strokeWidth={3} className="shrink-0 text-mpesa" aria-hidden="true" />
          <span className="font-semibold">
            <span className="sm:hidden">Your size</span>
            <span className="hidden sm:inline">Fits your saved size, EU {mySize}</span>
          </span>
        </>
      ) : (
        <>
          <AlertTriangle size={16} className="shrink-0 text-box" aria-hidden="true" />
          <span>
            <span className="sm:hidden">Not your size (EU {mySize})</span>
            <span className="hidden sm:inline">Not your saved size (EU {mySize}). Check before you pay.</span>
          </span>
        </>
      )}
    </p>
  );

  return (
    <li className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3.5 border-b border-ink py-4 sm:grid-cols-[10.5rem_minmax(0,1fr)_auto] sm:gap-6 sm:py-6">
      <Link
        href={`/product/${data.id}`}
        className="relative aspect-square border border-ink bg-[#ECEEEE]"
        aria-label={`${data.name}, EU ${eu}`}
      >
        <Image fill src={data.images?.[0]?.url || "/image.png"} alt="" sizes="(min-width: 640px) 168px, 104px" className="object-cover" />
        {/* Phones: the size rides on the photo, since the full box label doesn't fit. */}
        <span className="width-wide tabular absolute -bottom-px -left-px bg-ink px-1.5 py-0.5 text-[0.8125rem] font-black text-paper sm:hidden">
          EU {eu}
        </span>
      </Link>

      <div className="flex min-w-0 flex-col gap-1 sm:gap-2.5">
        <div>
          <p className="text-[0.8125rem] font-semibold capitalize text-graphite sm:text-sm">{data.category?.name}</p>
          <div className="flex items-baseline justify-between gap-3">
            <Link href={`/product/${data.id}`} className="product-name width-wide text-lg font-black leading-tight hover:underline sm:text-2xl">
              {data.name}
            </Link>
            <span className="width-wide tabular shrink-0 font-black sm:hidden">{formatKES(Number(data.price) * (data.quantity || 1))}</span>
          </div>
        </div>
        <p className="text-[0.8125rem] text-graphite sm:hidden">
          {[localSize(data.size), sentenceCase(data.color?.name)].filter(Boolean).join(", ")}
        </p>
        <BoxLabel size={data.size} color={data.color} large className="hidden max-w-md sm:grid" />
        <QuantityStepper item={data} />
        <div className="mt-auto flex items-center justify-between gap-3 sm:mt-0">
          {fit || <span />}
          <button
            type="button"
            onClick={() => removeItem(lineKeyOf(data))}
            aria-label={`Remove ${data.name}, EU ${eu}`}
            className="py-2.5 text-[0.8125rem] font-semibold underline underline-offset-4 hover:text-graphite sm:hidden"
          >
            Remove
          </button>
        </div>
      </div>

      <div className="hidden flex-col items-end justify-between sm:flex">
        <div className="text-right">
          <p className="width-wide tabular text-[1.375rem] font-black">{formatKES(Number(data.price) * (data.quantity || 1))}</p>
          {(data.quantity || 1) > 1 && <p className="tabular text-sm text-graphite">{formatKES(Number(data.price))} each</p>}
        </div>
        <button
          type="button"
          onClick={() => removeItem(lineKeyOf(data))}
          aria-label={`Remove ${data.name}, EU ${eu}`}
          className="py-2 text-sm font-semibold underline underline-offset-4 hover:text-graphite"
        >
          Remove
        </button>
      </div>
    </li>
  );
};

CartItem.propTypes = {
  data: ProductPropType.isRequired,
};

export default CartItem;
