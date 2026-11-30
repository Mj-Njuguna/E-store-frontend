"use client";

import { ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";

import useCart, { selectItemCount } from "@/hooks/use-cart";
import useCartDrawer from "@/hooks/use-cart-drawer";
import { useWords } from "@/hooks/use-template";

/**
 * Bag button: shows the number of pairs and opens the bag drawer.
 */
const NavbarActions = () => {
  const w = useWords();
  const [isMounted, setIsMounted] = useState(false);
  const count = useCart(selectItemCount);
  const openDrawer = useCartDrawer((state) => state.onOpen);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const shown = isMounted ? count : 0;

  return (
    <button
      type="button"
      onClick={openDrawer}
      aria-label={`Open bag, ${w.count(shown)}`}
      className="flex h-10 items-center gap-2 border border-ink bg-ink px-3 text-paper transition-colors hover:bg-box hover:text-on-box"
    >
      <ShoppingBag size={18} aria-hidden="true" />
      <span className="tabular min-w-[1ch] text-sm font-bold">{shown}</span>
    </button>
  );
};

export default NavbarActions;
