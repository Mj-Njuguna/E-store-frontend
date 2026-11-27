import Link from "next/link";
import { notFound } from "next/navigation";

import Container from "@/components/ui/container";
import ProductCard from "@/components/ui/product-card";
import NoResults from "@/components/ui/no-results";
import getProducts from "@/actions/get-products";
import getCategory from "@/actions/get-category";
import { availableEuSizes, euSize, sentenceCase } from "@/lib/format";
import { cn } from "@/lib/utils";

export const revalidate = 60;

const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
];

const sortProducts = (products, sort) => {
  const list = [...products];
  if (sort === "price-asc") return list.sort((a, b) => Number(a.price) - Number(b.price));
  if (sort === "price-desc") return list.sort((a, b) => Number(b.price) - Number(a.price));
  return list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
};

/** Build a URL for this page with one param changed (null removes it). */
const hrefWith = (categoryId, current, changes) => {
  const params = new URLSearchParams();
  const next = { ...current, ...changes };
  for (const [key, value] of Object.entries(next)) {
    if (value) params.set(key, value);
  }
  const qs = params.toString();
  return `/category/${categoryId}${qs ? `?${qs}` : ""}`;
};

const Chip = ({ href, active, children, label }) => (
  <Link
    href={href}
    scroll={false}
    aria-current={active ? "true" : undefined}
    aria-label={label}
    className={cn(
      "inline-flex h-10 items-center gap-2 rounded-full border border-ink px-4 text-sm font-semibold transition-colors",
      active ? "bg-ink text-paper" : "bg-paper hover:bg-concrete"
    )}
  >
    {children}
  </Link>
);

/**
 * @param {Object} props
 * @param {Promise<{ categoryId: string }>} props.params URL parameters (a Promise in Next.js 15)
 * @param {Promise<{ size?: string, color?: string, sort?: string }>} props.searchParams Query parameters (a Promise in Next.js 15)
 */
export async function generateMetadata({ params }) {
  const { categoryId } = await params;
  const category = await getCategory(categoryId);
  const name = sentenceCase(category?.name ?? "");
  return { title: name ? `${name} sneakers` : "Brand" };
}

export default async function CategoryPage({ params, searchParams }) {
  const { categoryId } = await params;
  const { size, color, sort = "featured" } = (await searchParams) ?? {};

  const [category, products] = await Promise.all([
    getCategory(categoryId),
    getProducts({ categoryId }),
  ]);

  if (!category?.id) {
    notFound();
  }

  // Filter options come from what this brand actually has in stock.
  const sizes = availableEuSizes(products);
  const colors = Array.from(
    new Map(products.filter((p) => p.color).map((p) => [p.color.id, p.color])).values()
  );

  const filtered = sortProducts(
    products.filter(
      (p) => (!size || euSize(p.size) === size) && (!color || p.color?.id === color)
    ),
    sort
  );

  const current = { size, color, sort: sort === "featured" ? null : sort };
  const hasFilters = Boolean(size || color);

  return (
    <>
      <section className="border-b border-ink">
        <Container className="pb-8 pt-12">
          <h1 className="width-extra text-display-xl font-black capitalize">{category.name}</h1>
          <p className="tabular mt-3 text-lg text-graphite">
            {products.length} {products.length === 1 ? "pair" : "pairs"} for sale
          </p>
        </Container>
      </section>

      <Container className="pt-8">
        <div className="flex flex-col gap-5 border-b border-ink/15 pb-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-4">
            {sizes.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-2 w-16 text-sm font-bold">EU size</span>
                {sizes.map((s) => (
                  <Chip
                    key={s}
                    href={hrefWith(categoryId, current, { size: size === s ? null : s })}
                    active={size === s}
                  >
                    <span className="tabular">{s}</span>
                  </Chip>
                ))}
              </div>
            )}
            {colors.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-2 w-16 text-sm font-bold">Colour</span>
                {colors.map((c) => (
                  <Chip
                    key={c.id}
                    href={hrefWith(categoryId, current, { color: color === c.id ? null : c.id })}
                    active={color === c.id}
                  >
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 rounded-full border border-ink/40"
                      style={{ backgroundColor: c.value }}
                    />
                    {sentenceCase(c.name)}
                  </Chip>
                ))}
              </div>
            )}
          </div>

          <nav aria-label="Sort" className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <span className="font-bold">Sort</span>
            {SORTS.map((option) => (
              <Link
                key={option.value}
                href={hrefWith(categoryId, current, { sort: option.value === "featured" ? null : option.value })}
                scroll={false}
                aria-current={sort === option.value ? "true" : undefined}
                className={cn(
                  "underline-offset-4",
                  sort === option.value ? "font-bold underline decoration-2" : "text-graphite hover:text-ink hover:underline"
                )}
              >
                {option.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center justify-between py-5 text-sm">
          <p className="tabular text-graphite" aria-live="polite">
            Showing {filtered.length} of {products.length}
          </p>
          {hasFilters && (
            <Link href={hrefWith(categoryId, current, { size: null, color: null })} scroll={false} className="font-semibold underline underline-offset-4">
              Clear filters
            </Link>
          )}
        </div>

        {filtered.length === 0 ? (
          <NoResults
            bare
            title={products.length === 0 ? "No pairs listed yet." : "No pairs match those filters."}
            body={
              products.length === 0
                ? "New pairs are added as they come in."
                : "Try another size or colour, or clear the filters to see everything from this brand."
            }
            actionHref={products.length === 0 ? "/" : hrefWith(categoryId, current, { size: null, color: null })}
            actionLabel={products.length === 0 ? "Shop all pairs" : "Clear filters"}
          />
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
            {filtered.map((item, i) => (
              <li key={item.id}>
                <ProductCard data={item} priority={i < 4} />
              </li>
            ))}
          </ul>
        )}
      </Container>
    </>
  );
}
