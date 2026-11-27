import Image from "next/image";
import Link from "next/link";
import { X, Plus, Minus } from "lucide-react";

import BoxLabel from "@/components/ui/box-label";
import useCart from "@/hooks/use-cart";
import { formatKES } from "@/lib/format";
import { ProductPropType } from "@/types";

const CartItem = ({ data }) => {
  const { removeItem, incrementItem, decrementItem } = useCart();
  const quantity = data.quantity || 1;

  return (
    <li className="flex gap-4 border border-ink bg-paper p-3 sm:gap-6">
      <Link href={`/product/${data.id}`} className="relative aspect-square w-28 shrink-0 border border-ink bg-[#ECEEEE] sm:w-40">
        <Image
          fill
          src={data.images?.[0]?.url || "/image.png"}
          alt={data.name || ""}
          sizes="160px"
          className="object-cover"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm capitalize text-graphite">{data.category?.name}</p>
            <Link href={`/product/${data.id}`} className="product-name text-lg font-bold leading-snug hover:underline">
              {data.name}
            </Link>
          </div>
          <button
            type="button"
            onClick={() => removeItem(data.id)}
            aria-label={`Remove ${data.name}`}
            className="flex h-9 w-9 shrink-0 items-center justify-center border border-ink hover:bg-ink hover:text-paper"
          >
            <X size={16} />
          </button>
        </div>

        <BoxLabel size={data.size} color={data.color} className="mt-3 hidden max-w-sm sm:grid" />

        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <div className="flex items-center border border-ink">
            <button
              type="button"
              onClick={() => decrementItem(data.id)}
              aria-label={quantity === 1 ? `Remove ${data.name}` : "One fewer"}
              className="flex h-9 w-9 items-center justify-center hover:bg-concrete"
            >
              <Minus size={14} />
            </button>
            <span className="tabular w-8 text-center font-bold" aria-live="polite">{quantity}</span>
            <button
              type="button"
              onClick={() => incrementItem(data.id)}
              aria-label="One more"
              className="flex h-9 w-9 items-center justify-center hover:bg-concrete"
            >
              <Plus size={14} />
            </button>
          </div>
          <p className="tabular text-lg font-bold">{formatKES(Number(data.price) * quantity)}</p>
        </div>
      </div>
    </li>
  );
};

CartItem.propTypes = {
  data: ProductPropType.isRequired,
};

export default CartItem;
