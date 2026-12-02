"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import PropTypes from "prop-types";

import ProductLabel from "@/components/ui/product-label";
import SaveButton from "@/components/ui/save-button";
import useCart from "@/hooks/use-cart";
import { useSavedSize } from "@/hooks/use-my-size";
import { useWords } from "@/hooks/use-template";
import { formatKES } from "@/lib/format";
import { defaultVariant, sizesInStock } from "@/lib/variants";
import { cn } from "@/lib/utils";
import { ProductPropType } from "@/types";

/**
 * A product in the grid: the photo on white label stock, with the shop's label underneath.
 * The whole card links to the product; the + button adds straight to the bag and
 * the heart saves it for later. `note`: an extra line under the label (the Saved page's markers).
 */
const ProductCard = ({ data, priority = false, fetchPriority, note = null }) => {
  const router = useRouter();
  const addItem = useCart((state) => state.addItem);
  const mySize = useSavedSize();
  const w = useWords();
  const sizes = sizesInStock(data);
  const fitsMe = Boolean(mySize) && !w.simple && sizes.includes(mySize);
  const isSold = Boolean(data.isSold) || sizes.length === 0;
  // The + adds straight away when the size is obvious (saved size, or the only one); otherwise it opens the pair.
  const quick = isSold ? null : defaultVariant(data, mySize);
  const ranged = data.priceMax > data.priceMin;
  const href = `/product/${data.id}`;
  const prefetch = () => router.prefetch(href);

  return (
    <article className={cn("group relative flex flex-col border border-ink bg-paper", isSold && "opacity-70")}>
      <div className="relative aspect-square overflow-hidden bg-[#ECEEEE]">
        <Image
          src={data.images?.[0]?.url || "/image.png"}
          alt=""
          fill
          priority={priority}
          fetchPriority={fetchPriority}
          sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 50vw"
          className={cn("object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]", isSold && "grayscale")}
        />
        {isSold && (
          <span className="absolute inset-x-0 bottom-0 bg-ink py-1.5 text-center text-sm font-bold text-paper">Sold out</span>
        )}
        {fitsMe && !isSold && (
          <span className="absolute left-0 top-0 bg-box px-2 py-1 text-xs font-bold text-on-box">
            Your size
          </span>
        )}
      </div>

      <div className="flex items-start justify-between gap-3 px-3 pb-2 pt-3">
        <h3 className="product-name min-w-0 text-[0.9375rem] font-bold leading-snug">
          {/* Pages are cached, so a click is quick anyway: prefetch on intent (hover, touch, focus),
              not for every card that scrolls into view, which would cost shoppers data. */}
          <Link
            href={href}
            prefetch={false}
            onPointerEnter={prefetch}
            onTouchStart={prefetch}
            onFocus={prefetch}
            className="after:absolute after:inset-0 after:content-['']"
          >
            {data.name}
          </Link>
        </h3>
        <p className="tabular shrink-0 text-[0.9375rem] font-semibold">
          {ranged && <span className="font-normal text-graphite">From </span>}
          {formatKES(data.priceMin ?? data.price)}
        </p>
      </div>

      <ProductLabel size={data.size} sizes={sizes} color={data.color} className="mx-3 mb-3" />

      {note && <div className="border-t border-ink px-3 py-2.5 text-[0.8125rem] leading-snug">{note}</div>}

      {/* Under the + (or in its place when sold out: sold-out pairs can still be saved). */}
      <SaveButton product={data} className={cn("absolute right-2", isSold ? "top-2" : "top-14")} />

      {quick ? (
        <button
          type="button"
          onClick={() => addItem(data, quick)}
          aria-label={`Add ${data.name}${w.simple ? "" : `, ${w.shoe ? `EU ${quick.size?.value}` : quick.size?.name}`}, to bag`}
          className="absolute right-2 top-2 z-10 flex h-10 w-10 items-center justify-center border border-ink bg-paper transition-colors hover:bg-box hover:text-on-box"
        >
          <Plus size={18} strokeWidth={2.5} />
        </button>
      ) : !isSold && (
        <Link
          href={href}
          prefetch={false}
          onPointerEnter={prefetch}
          onTouchStart={prefetch}
          onFocus={prefetch}
          aria-label={`Choose a ${w.shoe ? "size" : w.sizeLabel.toLowerCase()} for ${data.name}`}
          className="absolute right-2 top-2 z-10 flex h-10 w-10 items-center justify-center border border-ink bg-paper transition-colors hover:bg-box hover:text-on-box"
        >
          <Plus size={18} strokeWidth={2.5} />
        </Link>
      )}
    </article>
  );
};

ProductCard.propTypes = {
  data: ProductPropType.isRequired,
  /** Preload the photo (above-the-fold cards). */
  priority: PropTypes.bool,
  /** "high" for the first cards, which are likely the largest paint. */
  fetchPriority: PropTypes.oneOf(["high", "low", "auto"]),
  /** Extra line under the label, e.g. "Price dropped". */
  note: PropTypes.node,
};

export default ProductCard;
