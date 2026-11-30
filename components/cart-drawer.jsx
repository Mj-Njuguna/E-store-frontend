"use client";

import Image from "next/image";
import Link from "next/link";
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from "@headlessui/react";
import { X } from "lucide-react";

import Button from "@/components/ui/button";
import QuantityStepper from "@/components/ui/quantity-stepper";
import useCart, { lineKeyOf, selectItemCount, selectTotalCents } from "@/hooks/use-cart";
import useCartDrawer from "@/hooks/use-cart-drawer";
import { euSize, formatKES } from "@/lib/format";
import { useWords } from "@/hooks/use-template";

/**
 * Slide-over bag. Opens whenever a pair is added so the shopper can keep
 * browsing or go straight to checkout.
 */
const CartDrawer = () => {
  const w = useWords();
  const { isOpen, onClose } = useCartDrawer();
  const items = useCart((state) => state.items);
  const count = useCart(selectItemCount);
  const totalCents = useCart(selectTotalCents);
  const removeItem = useCart((state) => state.removeItem);

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <DialogBackdrop
        transition
        className="fixed inset-0 bg-ink/40 transition-opacity duration-300 data-[closed]:opacity-0"
      />
      <div className="fixed inset-0 flex justify-end">
        <DialogPanel
          transition
          className="flex h-full w-full max-w-md flex-col border-l border-ink bg-concrete transition-transform duration-300 ease-out data-[closed]:translate-x-full"
        >
          <div className="flex items-center justify-between border-b border-ink px-5 py-4">
            <DialogTitle className="width-wide text-xl font-black">
              Your bag <span className="tabular font-semibold text-graphite">({w.count(count)})</span>
            </DialogTitle>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close bag"
              className="flex h-10 w-10 items-center justify-center border border-ink bg-paper hover:bg-ink hover:text-paper"
            >
              <X size={18} />
            </button>
          </div>

          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-start justify-center gap-4 px-5">
              <p className="width-wide text-2xl font-black">Your bag is empty.</p>
              <p className="text-graphite">{w.simple ? "Everything for sale is on the home page." : `Pick your size on the home page to see ${w.items} that fit.`}</p>
              <Button variant="secondary" onClick={onClose}>Keep browsing</Button>
            </div>
          ) : (
            <>
              <ul className="flex-1 divide-y divide-ink/15 overflow-y-auto px-5">
                {items.map((item) => {
                  return (
                    <li key={lineKeyOf(item)} className="flex gap-4 py-4">
                      <Link
                        href={`/product/${item.id}`}
                        onClick={onClose}
                        className="relative h-24 w-24 shrink-0 border border-ink bg-paper"
                      >
                        <Image
                          src={item.images?.[0]?.url || "/image.png"}
                          alt={item.name}
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <p className="product-name font-bold leading-snug">{item.name}</p>
                        <p className="tabular mt-0.5 text-sm text-graphite">
                          {!w.simple && (w.shoe ? `EU ${euSize(item.size)}` : item.size?.name)}
                          <span className={w.simple ? "capitalize" : "ml-3 capitalize"}>{item.color?.name}</span>
                        </p>
                        <QuantityStepper item={item} className="mt-2" />
                        <div className="mt-auto flex items-center justify-between pt-2">
                          <button
                            type="button"
                            onClick={() => removeItem(lineKeyOf(item))}
                            aria-label={`Remove ${item.name}${w.simple ? "" : `, ${w.shoe ? `EU ${euSize(item.size)}` : item.size?.name ?? ""}`}`}
                            className="py-1 text-sm font-semibold underline underline-offset-4 hover:text-graphite"
                          >
                            Remove
                          </button>
                          <p className="tabular font-semibold">{formatKES(Number(item.price) * (item.quantity || 1))}</p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="border-t border-ink bg-paper px-5 py-5">
                <div className="flex items-baseline justify-between">
                  <span className="font-semibold">Total</span>
                  <span className="width-wide tabular text-2xl font-black">{formatKES(totalCents / 100)}</span>
                </div>
                <p className="mt-1 text-sm text-graphite">You pay with M-Pesa at checkout.</p>
                <Link
                  href="/cart"
                  onClick={onClose}
                  className="mt-4 flex w-full items-center justify-center border border-ink bg-box px-6 py-3.5 font-bold text-on-box transition-colors hover:bg-ink hover:text-paper"
                >
                  Go to checkout
                </Link>
              </div>
            </>
          )}
        </DialogPanel>
      </div>
    </Dialog>
  );
};

export default CartDrawer;
