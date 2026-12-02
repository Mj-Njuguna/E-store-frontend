"use client";

import { ShoppingBag } from "lucide-react";

import { CountBadge, headerIconClass } from "@/components/ui/header-icon";
import useCart, { selectItemCount } from "@/hooks/use-cart";
import useCartDrawer from "@/hooks/use-cart-drawer";
import useIsMounted from "@/hooks/use-is-mounted";
import { useWords } from "@/hooks/use-template";

/**
 * Bag button: a plain bag icon with the number of pairs as an accent badge;
 * opens the bag drawer.
 */
const NavbarActions = () => {
  const w = useWords();
  const mounted = useIsMounted();
  const count = useCart(selectItemCount);
  const openDrawer = useCartDrawer((state) => state.onOpen);
  const shown = mounted ? count : 0;

  return (
    <button type="button" onClick={openDrawer} aria-label={`Open bag, ${w.count(shown)}`} className={headerIconClass}>
      <ShoppingBag size={22} strokeWidth={2} aria-hidden="true" />
      <CountBadge count={shown} accent />
    </button>
  );
};

export default NavbarActions;
