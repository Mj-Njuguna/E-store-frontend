import Link from "next/link";
import { notFound } from "next/navigation";

import ProductList from "@/components/product-list";
import Gallery from "@/components/gallery";
import Info from "@/components/info";
import Container from "@/components/ui/container";
import getProduct from "@/actions/get-product";
import getProducts from "@/actions/get-products";
import { sentenceCase } from "@/lib/format";

export const revalidate = 30;

/**
 * @param {Object} props
 * @param {Promise<{ productId: string }>} props.params URL parameters (a Promise in Next.js 15)
 */
export async function generateMetadata({ params }) {
  const { productId } = await params;
  const product = await getProduct(productId);
  if (!product) return { title: "Pair not found" };
  const name = product.name.replace(/\b\w/g, (c) => c.toUpperCase());
  return {
    title: `${name}, EU ${product.size?.value}`,
    description: `${name} in ${product.color?.name}, EU ${product.size?.value}. Pay with M-Pesa.`,
  };
}

/**
 * @param {Object} props
 * @param {Promise<{ productId: string }>} props.params URL parameters (a Promise in Next.js 15)
 */
export default async function ProductPage({ params }) {
  const { productId } = await params;
  const product = await getProduct(productId);

  if (!product) {
    notFound();
  }

  const sameBrand = await getProducts({ categoryId: product.category?.id });
  const related = sameBrand.filter((p) => p.id !== product.id).slice(0, 4);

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

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Gallery images={product.images} name={product.name} />
        </div>
        <Info data={product} />
      </div>

      <div className="mt-24">
        <ProductList title={`More from ${sentenceCase(product.category?.name) || "this brand"}`} items={related} />
      </div>
    </Container>
  );
}
