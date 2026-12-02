"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";

import useCartDrawer from "@/hooks/use-cart-drawer";
import useLazyOpen from "@/hooks/use-lazy-open";

const loadPanel = () => import("@/components/cart-drawer-panel");
const CartDrawerPanel = dynamic(loadPanel, { ssr: false });

/**
 * Slide-over bag, mounted the first time it opens. Its code downloads when the browser
 * is idle after the page loads, so the first "Add to bag" opens it without waiting.
 */
const CartDrawer = () => {
  const isOpen = useCartDrawer((state) => state.isOpen);
  const { mounted, prefetch } = useLazyOpen(isOpen, loadPanel);

  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((cb) => setTimeout(cb, 3000));
    const cancel = window.cancelIdleCallback ?? clearTimeout;
    const id = idle(prefetch, { timeout: 6000 });
    return () => cancel(id);
  }, [prefetch]);

  return mounted ? <CartDrawerPanel /> : null;
};

export default CartDrawer;
