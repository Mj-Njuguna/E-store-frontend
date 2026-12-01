"use client";

import { useEffect } from "react";
import { useAuth } from "@clerk/nextjs";
import useCart, { lineKeyOf } from "@/hooks/use-cart";
import { readCartItems, removeCart } from "@/lib/cart-storage";

/**
 * Authentication check component
 * Handles cart synchronization between anonymous and authenticated states
 */
const AuthCheck = () => {
  const { userId, isLoaded } = useAuth();
  const { items, setItems } = useCart((state) => ({
    items: state.items,
    setItems: state.setItems,
  }));

  useEffect(() => {
    if (isLoaded) {
      if (userId) {
        // Get anonymous cart items before setting new userId
        // This shop's bags only (lib/cart-storage.js).
        const anonymousItems = readCartItems("anonymous");

        // Set the new userId
        localStorage.setItem("userId", userId);

        // Get existing user cart
        const userItems = readCartItems(userId);

        // Merge carts: Add items from anonymous cart that aren't in user cart
        const mergedItems = [...userItems];
        anonymousItems.forEach((anonymousItem) => {
          // One line per product and size.
          if (!mergedItems.some((item) => lineKeyOf(item) === lineKeyOf(anonymousItem))) {
            mergedItems.push(anonymousItem);
          }
        });

        // Update cart with merged items
        setItems(mergedItems);

        // Clean up anonymous cart
        removeCart("anonymous");
      } else {
        localStorage.removeItem("userId");
      }
    }
  }, [userId, isLoaded, setItems]);

  return null;
};

export default AuthCheck;
