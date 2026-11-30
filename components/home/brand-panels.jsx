import Image from "next/image";
import Link from "next/link";
import PropTypes from "prop-types";

import Container from "@/components/ui/container";
import { FALLBACK_TEMPLATE, wordsOf } from "@/lib/templates";

/**
 * One panel per brand (or category): its name set wide, how many pairs, and a strip of photos.
 */
const BrandPanels = ({ categories, products, template = FALLBACK_TEMPLATE }) => {
  const w = wordsOf(template);
  const panels = categories
    .map((category) => ({
      category,
      pairs: products.filter((p) => p.category?.id === category.id),
    }))
    .filter((panel) => panel.pairs.length > 0);

  if (panels.length === 0) return null;

  return (
    <section aria-labelledby="brands-title" className="mt-24">
      <Container>
        <h2 id="brands-title" className="text-xl font-bold">Shop by {w.group}</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {panels.map(({ category, pairs }) => (
            <Link
              key={category.id}
              href={`/category/${category.id}`}
              className="group flex flex-col justify-between border border-ink bg-paper transition-colors hover:bg-ink hover:text-paper"
            >
              <div className="flex items-baseline justify-between gap-4 p-5">
                <span className="width-extra text-display-lg font-black capitalize">{category.name}</span>
                <span className="tabular shrink-0 font-semibold">
                  {w.count(pairs.length)}
                </span>
              </div>
              <div className="grid grid-cols-3 border-t border-ink">
                {pairs.slice(0, 3).map((pair, i) => (
                  <div
                    key={pair.id}
                    className={`relative aspect-square bg-[#ECEEEE] ${i < 2 ? "border-r border-ink" : ""}`}
                  >
                    <Image
                      src={pair.images?.[0]?.url || "/image.png"}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 15vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
};

BrandPanels.propTypes = {
  template: PropTypes.object,
  categories: PropTypes.array.isRequired,
  products: PropTypes.array.isRequired,
};

export default BrandPanels;
