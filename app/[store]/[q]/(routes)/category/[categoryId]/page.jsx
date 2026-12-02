import { notFound } from "next/navigation";

import BillboardMedia from "@/components/billboard-media";
import { getImageSize } from "@/lib/image-info";
import Container from "@/components/ui/container";
import CatalogView from "@/components/catalog/catalog-view";
import NoResults from "@/components/ui/no-results";
import getCatalog from "@/actions/get-catalog";
import getCategory from "@/actions/get-category";
import getStorefront from "@/actions/get-storefront";
import { readCatalogParams } from "@/lib/catalog-params";
import { pageParams, searchOf } from "@/lib/page-params";
import { sentenceCase } from "@/lib/format";
import { wordsOf } from "@/lib/templates";

export const revalidate = 60;

export async function generateStaticParams() {
  return [];
}

/**
 * @param {Object} props
 * @param {Promise<{ categoryId: string }>} props.params URL parameters (a Promise in Next.js 15)
 */
export async function generateMetadata({ params }) {
  const { storeId, categoryId } = await pageParams(params);
  const [category, store] = await Promise.all([getCategory(storeId, categoryId), getStorefront(storeId)]);
  const name = sentenceCase(category?.name ?? "");
  const w = wordsOf(store.template);
  // "Nike sneakers" for a sneaker shop; just the name for other shops.
  return { title: name ? (w.shoe ? `${name} sneakers` : name) : w.Group };
}

/**
 * @param {Object} props
 * @param {Promise<{ store: string, q: string, categoryId: string }>} props.params URL parameters (a Promise in Next.js 15); q carries the filters
 */
export default async function CategoryPage({ params }) {
  const { storeId, q, categoryId } = await pageParams(params);
  const [store, category] = await Promise.all([getStorefront(storeId), getCategory(storeId, categoryId)]);

  if (!category?.id) {
    notFound();
  }
  const w = wordsOf(store.template);

  const { current, query } = readCatalogParams(searchOf(q), store);
  // The brand comes from the path, not a filter.
  delete current.category;
  const banner = category.billboard?.imageUrl;
  const phoneBanner = category.billboard?.mobileImageUrl || "";
  // All four at once: the banner sizes only need the category, not the catalog.
  const [catalog, brandOnly, bannerSize, phoneBannerSize] = await Promise.all([
    getCatalog(storeId, { ...query, category: categoryId }),
    getCatalog(storeId, { category: categoryId, limit: 0 }),
    banner ? getImageSize(banner) : null,
    phoneBanner ? getImageSize(phoneBanner) : null,
  ]);
  const brandTotal = brandOnly.total;

  return (
    <>
      {banner && (
        <Container className="pt-6">
          {/* The billboard is imagery only: its name is an internal label. */}
          <BillboardMedia
            imageUrl={banner}
            videoUrl={category.billboard?.videoUrl}
            size={bannerSize}
            mobileImageUrl={phoneBanner}
            mobileSize={phoneBannerSize}
          />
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
          template={store.template}
          pageSize={store.catalog.pageSize}
          emptyState={
            brandTotal === 0 ? (
              <NoResults bare title={`No ${w.items} listed yet.`} body={`New ${w.items} are added as they come in.`} actionLabel={`Shop all ${w.items}`} />
            ) : undefined
          }
        />
      </Container>
    </>
  );
}
