"use client";

import { useEffect, useState } from "react";
import { LayoutGroup, motion, useReducedMotion } from "framer-motion";
import PropTypes from "prop-types";

import Container from "@/components/ui/container";
import ProductCard from "@/components/ui/product-card";
import useMySize from "@/hooks/use-my-size";
import { euSize } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Home hero + grid. The EU sizes in stock are the headline: tapping one
 * remembers it and re-sorts the grid so the pairs that fit come first.
 */
const ShopBySize = ({ products, sizes }) => {
  const storedSize = useMySize((state) => state.size);
  const setSize = useMySize((state) => state.setSize);
  const clearSize = useMySize((state) => state.clearSize);
  const reduceMotion = useReducedMotion();

  // A shared link like /?size=38 picks the size for the visitor.
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("size");
    if (fromUrl && sizes.includes(fromUrl)) setSize(fromUrl);
  }, [sizes, setSize]);

  // Only honour a remembered size if this store currently has it.
  const [selected, setSelected] = useState(null);
  useEffect(() => {
    setSelected(storedSize && sizes.includes(storedSize) ? storedSize : null);
  }, [storedSize, sizes]);

  const choose = (size) => {
    if (size === selected) {
      clearSize();
    } else {
      setSize(size);
    }
  };

  const fits = selected ? products.filter((p) => euSize(p.size) === selected) : products;
  const others = selected ? products.filter((p) => euSize(p.size) !== selected) : [];

  const transition = reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 38 };

  return (
    <>
      <section aria-labelledby="hero-title" className="border-b border-ink">
        <Container className="pb-10 pt-12 sm:pt-16">
          <h1 id="hero-title" className="width-extra max-w-4xl text-display-lg font-black">
            Sneakers in your size.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-graphite">
            Every pair here is one size, one colour. Tap your EU size and the pairs that fit move to the front.
          </p>

          <div role="group" aria-label="Your EU size" className="mt-10 flex flex-wrap items-end gap-x-2 gap-y-3 sm:gap-x-4">
            {sizes.map((size) => {
              const isSelected = size === selected;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => choose(size)}
                  aria-pressed={isSelected}
                  aria-label={`EU ${size}`}
                  className={cn(
                    "width-extra tabular border border-transparent px-2 text-display-xl font-black leading-none transition-colors",
                    isSelected
                      ? "border-ink bg-box text-ink"
                      : "text-transparent [-webkit-text-stroke:2px_#000] hover:bg-paper hover:text-ink hover:[-webkit-text-stroke:0]"
                  )}
                >
                  {size}
                </button>
              );
            })}
          </div>

          <p className="mt-6 text-[0.9375rem]" aria-live="polite">
            {selected ? (
              <>
                <span className="font-bold">
                  {fits.length} {fits.length === 1 ? "pair fits" : "pairs fit"} EU {selected}.
                </span>{" "}
                <button type="button" onClick={clearSize} className="underline underline-offset-4 hover:text-graphite">
                  Show all sizes
                </button>
              </>
            ) : (
              <span className="text-graphite">Showing all {products.length} pairs.</span>
            )}
          </p>
        </Container>
      </section>

      <Container className="pt-10">
        <LayoutGroup>
          <motion.ul layout className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
            {fits.map((product, index) => (
              <motion.li key={product.id} layout transition={transition}>
                <ProductCard data={product} priority={index < 4} />
              </motion.li>
            ))}
          </motion.ul>

          {others.length > 0 && (
            <>
              <h2 className="mt-16 text-xl font-bold">Other sizes</h2>
              <p className="mt-1 text-graphite">These won&apos;t be EU {selected}, but you might know your size in another fit.</p>
              <motion.ul layout className="mt-6 grid grid-cols-2 gap-3 opacity-80 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
                {others.map((product) => (
                  <motion.li key={product.id} layout transition={transition}>
                    <ProductCard data={product} />
                  </motion.li>
                ))}
              </motion.ul>
            </>
          )}
        </LayoutGroup>
      </Container>
    </>
  );
};

ShopBySize.propTypes = {
  products: PropTypes.array.isRequired,
  sizes: PropTypes.arrayOf(PropTypes.string).isRequired,
};

export default ShopBySize;
