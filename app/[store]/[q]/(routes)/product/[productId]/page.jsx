import Link from "next/link";
import { notFound } from "next/navigation";

import ProductList from "@/components/product-list";
import Gallery from "@/components/gallery";
import Info from "@/components/info";
import ProductHeading from "@/components/product-heading";
import Container from "@/components/ui/container";
import getProduct from "@/actions/get-product";
import getCatalog from "@/actions/get-catalog";
import { sentenceCase } from "@/lib/format";
import { sizesInStock } from "@/lib/variants";
import getStorefront from "@/actions/get-storefront";
import { compareSizes, wordsOf } from "@/lib/templates";
import { pageParams } from "@/lib/page-params";

export const revalidate = 30;

export async function generateStaticParams() {
  return [];
}

/**
 * @param {Object} props
 * @param {Promise<{ productId: string }>} props.params URL parameters (a Promise in Next.js 15)
 */
export async function generateMetadata({ params }) {
  const { storeId, productId } = await pageParams(params);
  const [product, store] = await Promise.all([getProduct(storeId, productId), getStorefront(storeId)]);
  const w = wordsOf(store.template);
  if (!product) return { title: `${w.Item} not found` };
  const name = product.name.replace(/\b\w/g, (c) => c.toUpperCase());
  return {
    title: name,
    description: `${name} in ${product.color?.name}${sizesInStock(product).length && !w.simple ? `, ${w.shoe ? "EU " : "sizes "}${[...sizesInStock(product)].sort(compareSizes).join(", ")}` : ""}. Pay with M-Pesa.`,
  };
}

/**
 * @param {Object} props
 * @param {Promise<{ productId: string }>} props.params URL parameters (a Promise in Next.js 15)
 */
export default async function ProductPage({ params }) {
  const { storeId, productId } = await pageParams(params);
  const [product, store] = await Promise.all([getProduct(storeId, productId), getStorefront(storeId)]);
  const w = wordsOf(store.template);

  if (!product) {
    notFound();
  }

  // Five from the brand, so four remain after leaving out this one.
  const sameBrand = product.category?.id ? await getCatalog(storeId, { category: product.category.id, limit: 5 }) : { items: [] };
  const related = sameBrand.items.filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <Container className="pb-28 pt-6 sm:pb-0">
      <nav aria-label="Breadcrumb" className="text-sm">
        <ol className="flex flex-wrap items-center gap-2 text-graphite">
          <li><Link href="/" className="hover:text-ink hover:underline">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={`/category/${product.category?.id}`} className="capitalize hover:text-ink hover:underline">
              {product.category?.name}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="product-name font-semibold text-ink">{product.name}</li>
        </ol>
      </nav>

      {/* Phone: heading, photos, details. Desktop: photos on the left, heading and details on the right. */}
      <div className="mt-4 grid gap-y-5 lg:mt-6 lg:grid-cols-[1.15fr_1fr] lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-8">
        <ProductHeading data={product} className="lg:col-start-2 lg:row-start-1" />
        <div className="sticky-under-nav lg:sticky lg:top-[calc(var(--nav-offset)+2rem)] lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-start">
          <Gallery images={product.images} name={product.name} />
        </div>
        <Info data={product} className="mt-3 lg:col-start-2 lg:row-start-2 lg:mt-0" />
      </div>

      <div className="mt-24">
        <ProductList title={`More from ${sentenceCase(product.category?.name) || `this ${w.group}`}`} items={related} />
      </div>
    </Container>
  );
}
