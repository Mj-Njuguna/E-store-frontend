import { notFound } from "next/navigation";

import Container from "@/components/ui/container";
import CatalogView from "@/components/catalog/catalog-view";
import NoResults from "@/components/ui/no-results";
import getCatalog from "@/actions/get-catalog";
import getStorefront from "@/actions/get-storefront";
import { readCatalogParams } from "@/lib/catalog-params";
import { pageParams, searchOf } from "@/lib/page-params";
import { genderLabel, isShopGender } from "@/lib/gender";
import { wordsOf } from "@/lib/templates";

export const revalidate = 60;

export async function generateStaticParams() {
  return [];
}

/**
 * @param {Object} props
 * @param {Promise<{ gender: string }>} props.params URL parameters (a Promise in Next.js 15)
 */
export async function generateMetadata({ params }) {
  const { storeId, gender } = await pageParams(params);
  const store = await getStorefront(storeId);
  return { title: isShopGender(gender) ? `${genderLabel(gender)} ${store.template.name.toLowerCase()}` : "Shop" };
}

/**
 * Male, Female or Kids: every brand, with brand as a filter. Unisex pairs
 * are listed under Male and Female.
 * @param {Object} props
 * @param {Promise<{ store: string, q: string, gender: string }>} props.params URL parameters (a Promise in Next.js 15); q carries the filters
 */
export default async function GenderPage({ params }) {
  const { storeId, q, gender } = await pageParams(params);
  const store = await getStorefront(storeId);
  // Shops without a Male / Female / Kids menu (General) have no gender pages.
  if (!isShopGender(gender) || !store.template.audience) {
    notFound();
  }
  const w = wordsOf(store.template);
  const { current, query } = readCatalogParams(searchOf(q), store);
  // The gender comes from the path, not a filter.
  delete current.gender;
  const [catalog, genderOnly] = await Promise.all([
    getCatalog(storeId, { ...query, gender }),
    getCatalog(storeId, { gender, limit: 0 }),
  ]);

  return (
    <Container className="pt-2">
      <CatalogView
        catalog={catalog}
        heading={<h1 className="width-extra truncate text-2xl font-black sm:text-[2rem]">{genderLabel(gender)}</h1>}
        basePath={`/shop/${gender}`}
        current={current}
        fixed={{ gender }}
        hidden={["gender"]}
        defaultSort={store.catalog.defaultSort}
        template={store.template}
        pageSize={store.catalog.pageSize}
        emptyState={
          genderOnly.total === 0 ? (
            <NoResults bare title={`No ${genderLabel(gender).toLowerCase()} ${w.items} listed yet.`} body={`New ${w.items} are added as they come in.`} actionLabel={`Shop all ${w.items}`} />
          ) : undefined
        }
      />
    </Container>
  );
}
