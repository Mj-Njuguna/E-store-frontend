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
  // The brand comes from the path, not a filter chip.
  delete current.category;
  const catalog = await getCatalog({ ...query, category: categoryId });
  const brandTotal = catalog.facets.categories.find((c) => c.id === categoryId)?.count ?? catalog.total;

  return (
    <>
      <section className="border-b border-ink">
        <Container className="pb-8 pt-12">
          <h1 className="width-extra text-display-xl font-black capitalize">{category.name}</h1>
          <p className="tabular mt-3 text-lg text-graphite">
            {brandTotal} {brandTotal === 1 ? "pair" : "pairs"} for sale
          </p>
        </Container>
      </section>

      <Container className="pt-8">
        <CatalogView
          catalog={catalog}
          basePath={`/category/${categoryId}`}
          current={current}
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
