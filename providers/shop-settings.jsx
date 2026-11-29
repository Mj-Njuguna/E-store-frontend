"use client";

import PropTypes from "prop-types";

import useShop from "@/hooks/use-shop";

/**
 * Hands the store's shopping rules (from the admin settings) to client
 * components. Set during render so the very first client render has them.
 */
const ShopSettings = ({ maxPerOrder }) => {
  const value = Number.isInteger(maxPerOrder) && maxPerOrder > 0 ? maxPerOrder : 2;
  if (useShop.getState().maxPerOrder !== value) useShop.setState({ maxPerOrder: value });
  return null;
};

ShopSettings.propTypes = {
  maxPerOrder: PropTypes.number,
};

export default ShopSettings;
