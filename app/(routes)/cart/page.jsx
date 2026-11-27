"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import Container from "@/components/ui/container";
import NoResults from "@/components/ui/no-results";
import useCart from "@/hooks/use-cart";

import Summary from "./components/summary";
import CartItem from "./components/cart-item";

const API = process.env.NEXT_PUBLIC_API_URL;

/**
 * Checkout: the bag on the left, M-Pesa payment on the right.
 */
const CartPage = () => {
  const [isMounted, setIsMounted] = useState(false);
  const [notice, setNotice] = useState("");
  const items = useCart((state) => state.items);
  const syncPrices = useCart((state) => state.syncPrices);
  const synced = useRef(false);

  const describeSync = useCallback(({ changed, removed }) => {
    const parts = [];
    if (removed.length) parts.push(`${removed.join(", ")} sold and ${removed.length === 1 ? "was" : "were"} removed from your bag.`);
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
    fetch(`${API}/products`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((fresh) => {
        if (Array.isArray(fresh)) describeSync(syncPrices(fresh));
      })
      .catch(() => {});
  }, [isMounted, items.length, syncPrices, describeSync]);

  if (!isMounted) {
    return null;
  }

  return (
    <Container className="pt-12">
      <h1 className="width-extra text-display-lg font-black">Checkout</h1>

      {notice && (
        <p role="status" className="mt-6 max-w-3xl border-l-4 border-box bg-paper px-4 py-3 font-semibold">
          {notice}
        </p>
      )}

      {/* One stable tree: Summary must stay mounted so the payment result
          survives the bag being cleared on success. */}
      <div className="mt-10 grid items-start gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {items.length === 0 ? (
            <NoResults
              bare
              title="Your bag is empty."
              body="Pick your EU size on the home page to see the pairs that fit."
              actionLabel="Shop by size"
            />
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <CartItem key={item.id} data={item} />
              ))}
            </ul>
          )}
        </div>
        <div className="lg:col-span-5">
          <Summary onPricesSynced={describeSync} />
        </div>
      </div>
    </Container>
  );
};

export default CartPage;
