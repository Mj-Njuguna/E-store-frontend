"use client";

import { Minus, Plus } from "lucide-react";
import PropTypes from "prop-types";

import useCart, { lineKeyOf } from "@/hooks/use-cart";
import useShop from "@/hooks/use-shop";
import { cn } from "@/lib/utils";
import { useWords } from "@/hooks/use-template";

/**
 * How many of one size, for a bag line. Capped at what's in stock and the
 * store's per-order limit; says which cap was hit. Nothing to show when only
 * one pair is possible.
 */
const QuantityStepper = ({ item, className }) => {
  const w = useWords();
  const setQuantity = useCart((state) => state.setQuantity);
  const maxPerOrder = useShop((state) => state.maxPerOrder);
  const available = item.available ?? 1;
  const max = Math.max(1, Math.min(available, maxPerOrder));
  const quantity = item.quantity || 1;
  if (max <= 1 && quantity <= 1) return null;

  const key = lineKeyOf(item);
  const atMax = quantity >= max;
  const why = available <= maxPerOrder ? `Only ${available} in stock` : `Up to ${maxPerOrder} per order`;

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="flex items-center border border-ink" role="group" aria-label={`Quantity of ${item.name}${w.simple ? "" : `, ${w.shoe ? `EU ${item.size?.value}` : item.size?.name ?? ""}`}`}>
        <button
          type="button"
          onClick={() => setQuantity(key, quantity - 1)}
          aria-label={quantity === 1 ? `Remove ${item.name}` : "One fewer"}
          className="flex h-9 w-9 items-center justify-center hover:bg-concrete"
        >
          <Minus size={14} strokeWidth={2.5} aria-hidden="true" />
        </button>
        <span className="tabular w-8 text-center font-bold" aria-live="polite">{quantity}</span>
        <button
          type="button"
          onClick={() => setQuantity(key, quantity + 1)}
          disabled={atMax}
          aria-label="One more"
          className="flex h-9 w-9 items-center justify-center hover:bg-concrete disabled:cursor-not-allowed disabled:text-graphite/50 disabled:hover:bg-transparent"
        >
          <Plus size={14} strokeWidth={2.5} aria-hidden="true" />
        </button>
      </div>
      {atMax && <span className="text-xs text-graphite">{why}</span>}
    </div>
  );
};

QuantityStepper.propTypes = {
  item: PropTypes.object.isRequired,
  className: PropTypes.string,
};

export default QuantityStepper;
