import Image from "next/image";
import { notFound } from "next/navigation";

import Container from "@/components/ui/container";
import CatalogView from "@/components/catalog/catalog-view";
import NoResults from "@/components/ui/no-results";
import getCatalog from "@/actions/get-catalog";
import getCategory from "@/actions/get-category";
import getStorefront from "@/actions/get-storefront";
import { readCatalogParams } from "@/lib/catalog-params";
import { sentenceCase } from "@/lib/format";

export const revalidate = 60;

/**
 * @param {Object} props
 * @param {Promise<{ categoryId: string }>} props.params URL parameters (a Promise in Next.js 15)
 */
export async function generateMetadata({ params }) {
  const { categoryId } = await params;
  const category = await getCategory(categoryId);
  const name = sentenceCase(category?.name ?? "");
  return { title: name ? `${name} sneakers` : "Brand" };
}

/**
 * @param {Object} props
 * @param {Promise<{ categoryId: string }>} props.params URL parameters (a Promise in Next.js 15)
 * @param {Promise<Record<string, string>>} props.searchParams Query parameters (a Promise in Next.js 15)
 */
export default async function CategoryPage({ params, searchParams }) {
  const { categoryId } = await params;
  const [store, category] = await Promise.all([getStorefront(), getCategory(categoryId)]);

  if (!category?.id) {
    notFound();
  }

  const { current, query } = readCatalogParams((await searchParams) ?? {}, store);
  // The brand comes from the path, not a filter.
  delete current.category;
  const [catalog, brandOnly] = await Promise.all([
    getCatalog({ ...query, category: categoryId }),
    getCatalog({ category: categoryId, limit: 0 }),
  ]);
  const brandTotal = brandOnly.total;
  const banner = category.billboard?.imageUrl;

  return (
    <>
      {banner && (
        <Container className="pt-6">
          {/* The billboard is imagery only: its name is an internal label. */}
          <div className="relative aspect-[16/9] overflow-hidden border border-ink bg-[#ECEEEE] sm:aspect-[3/1]">
            <Image src={banner} alt="" fill priority sizes="(min-width: 1440px) 1360px, 100vw" className="object-cover" />
          </div>
        </Container>
      )}

      <Container className="pt-2">
        <CatalogView
          catalog={catalog}
          heading={<h1 className="width-extra truncate text-2xl font-black capitalize sm:text-[2rem]">{category.name}</h1>}
          basePath={`/category/${categoryId}`}
          current={current}
          fixed={{ category: categoryId }}
          hidden={["category"]}
          defaultSort={store.catalog.defaultSort}
          pageSize={store.catalog.pageSize}
          emptyState={
            brandTotal === 0 ? (
              <NoResults bare title="No pairs listed yet." body="New pairs are added as they come in." actionLabel="Shop all pairs" />
            ) : undefined
          }
        />
      </Container>
    </>
  );
}
