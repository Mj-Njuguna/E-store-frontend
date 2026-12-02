"use client";

import { useEffect, useMemo } from "react";
import PropTypes from "prop-types";

import { SHOP_DEFAULTS, ShopContext, shopStore } from "@/hooks/use-shop";
import useCart from "@/hooks/use-cart";
import useSaved from "@/hooks/use-saved";

/**
 * Hands the current shop's rules (from the admin settings) and its API to
 * client components through context. The browser-only mirror is updated
 * during render, in the browser only, so bag actions see the same values
 * from the first click.
 */
const ShopSettings = ({ maxPerOrder, delivery, apiBase, template, children }) => {
  const value = useMemo(
    () => ({
      maxPerOrder: Number.isInteger(maxPerOrder) && maxPerOrder > 0 ? maxPerOrder : SHOP_DEFAULTS.maxPerOrder,
      delivery: Array.isArray(delivery) ? delivery : [],
      apiBase: apiBase || SHOP_DEFAULTS.apiBase,
      template: template ?? SHOP_DEFAULTS.template,
    }),
    // The delivery list is compared by content: a new array with the same options is the same value.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [maxPerOrder, JSON.stringify(delivery), apiBase, template?.id]
  );

  if (typeof window !== "undefined") {
    const current = shopStore.getState();
    if (current.maxPerOrder !== value.maxPerOrder || current.apiBase !== value.apiBase || current.delivery !== value.delivery || current.template !== value.template) {
      shopStore.setState(value);
    }
  }

  // Moving to another shop without a full page load: load that shop's bag and saved items.
  useEffect(() => {
    useCart.persist.rehydrate();
    useSaved.persist.rehydrate();
  }, [value.apiBase]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
};

ShopSettings.propTypes = {
  maxPerOrder: PropTypes.number,
  delivery: PropTypes.arrayOf(PropTypes.object),
  apiBase: PropTypes.string,
  template: PropTypes.object,
  children: PropTypes.node,
};

export default ShopSettings;
