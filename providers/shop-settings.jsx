"use client";

import PropTypes from "prop-types";

import useShop from "@/hooks/use-shop";

/**
 * Hands the store's shopping rules (from the admin settings) to client
 * components. Set during render so the very first client render has them.
 */
const ShopSettings = ({ maxPerOrder, delivery }) => {
  const value = Number.isInteger(maxPerOrder) && maxPerOrder > 0 ? maxPerOrder : 2;
  const state = useShop.getState();
  if (state.maxPerOrder !== value) useShop.setState({ maxPerOrder: value });
  // Same options keep the same array, so effects keyed on it don't rerun.
  const options = Array.isArray(delivery) ? delivery : [];
  if (JSON.stringify(state.delivery) !== JSON.stringify(options)) useShop.setState({ delivery: options });
  return null;
};

ShopSettings.propTypes = {
  maxPerOrder: PropTypes.number,
  delivery: PropTypes.arrayOf(PropTypes.object),
};

export default ShopSettings;
