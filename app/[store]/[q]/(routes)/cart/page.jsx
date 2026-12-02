"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import Container from "@/components/ui/container";
import NoResults from "@/components/ui/no-results";
import useCart, { bagProductsUrl, lineKeyOf, selectItemCount } from "@/hooks/use-cart";

import Summary from "./components/summary";
import CartItem from "./components/cart-item";
import useShop from "@/hooks/use-shop";
import { useWords } from "@/hooks/use-template";

/** This shop's API, read at call time (browser only). */
const api = () => useShop.getState().apiBase;

/**
 * The bag and checkout: pairs on the left, the M-Pesa pay panel on the right
 * (below on phones, with a pay bar fixed to the bottom of the screen).
 */
const CartPage = () => {
  const w = useWords();
  const [isMounted, setIsMounted] = useState(false);
  const [notice, setNotice] = useState("");
  const items = useCart((state) => state.items);
  const syncPrices = useCart((state) => state.syncPrices);
  const pairCount = useCart(selectItemCount);
  const synced = useRef(false);

  const describeSync = useCallback(({ changed, removed, lowered = [] }) => {
    const parts = [];
    if (removed.length) parts.push(`${removed.join(", ")} sold out in your size and ${removed.length === 1 ? "was" : "were"} removed from your bag.`);
    if (lowered.length) parts.push(`Fewer of ${lowered.join(", ")} are left, so the quantity was lowered.`);
    if (changed.length) parts.push(`The price of ${changed.join(", ")} changed. Your total is updated.`);
    setNotice(parts.join(" "));
  }, []);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Make sure prices and availability are current before the shopper pays.
  useEffect(() => {
    if (!isMounted || synced.current || items.length === 0) return;
    synced.current = true;
    fetch(bagProductsUrl(api(), useCart.getState().items), { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((fresh) => {
        if (Array.isArray(fresh)) describeSync(syncPrices(fresh));
      })
      .catch(() => {});
  }, [isMounted, items.length, syncPrices, describeSync]);

  const heading = <h1 className="width-extra text-[2.375rem] font-black leading-none tracking-tight sm:text-display-md">Your bag</h1>;

  // The bag lives in this browser's storage, so it renders after mount. Until then, hold the
  // page's shape (heading plus the empty bag's height) so the footer doesn't jump down.
  if (!isMounted) {
    return (
      <Container className="pb-28 pt-8 sm:pt-12 lg:pb-0">
        <div className="flex items-baseline gap-4">{heading}</div>
        <div aria-hidden="true" className="mt-6 h-[18.75rem] sm:mt-9 lg:h-[16.75rem]" />
      </Container>
    );
  }

  return (
    <Container className="pb-28 pt-8 sm:pt-12 lg:pb-0">
      <div className="flex items-baseline gap-4">
        {heading}
        {items.length > 0 && (
          <p className="text-graphite sm:text-lg">
            {w.count(pairCount)}
          </p>
        )}
      </div>

      {notice && (
        <p role="status" className="mt-6 max-w-3xl border-l-4 border-box bg-paper px-4 py-3 font-semibold">
          {notice}
        </p>
      )}

      {/* One stable tree: Summary must stay mounted so the payment result
          survives the bag being cleared on success. */}
      <div className="mt-6 grid items-start gap-6 sm:mt-9 lg:grid-cols-[minmax(0,1fr)_28.75rem] lg:gap-10">
        <div>
          {items.length === 0 ? (
            <NoResults
              bare
              title="Your bag is empty."
              body={w.simple ? `Everything for sale is on the home page.` : `Pick your ${w.shoe ? "EU size" : "size"} on the home page to see the ${w.items} that fit.`}
              actionLabel="Shop by size"
            />
          ) : (
            <ul className="border-t-2 border-ink">
              {items.map((item) => (
                <CartItem key={lineKeyOf(item)} data={item} />
              ))}
            </ul>
          )}
        </div>
        <div className="sticky-under-nav lg:sticky lg:top-[calc(var(--nav-offset)+2rem)]">
          <Summary onPricesSynced={describeSync} />
        </div>
      </div>
    </Container>
  );
};

export default CartPage;
