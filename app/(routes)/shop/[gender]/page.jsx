import { notFound } from "next/navigation";

import Container from "@/components/ui/container";
import CatalogView from "@/components/catalog/catalog-view";
import NoResults from "@/components/ui/no-results";
import getCatalog from "@/actions/get-catalog";
import getStorefront from "@/actions/get-storefront";
import { readCatalogParams } from "@/lib/catalog-params";
import { genderLabel, isShopGender } from "@/lib/gender";

export const revalidate = 60;

/**
 * @param {Object} props
 * @param {Promise<{ gender: string }>} props.params URL parameters (a Promise in Next.js 15)
 */
export async function generateMetadata({ params }) {
  const { gender } = await params;
  return { title: isShopGender(gender) ? `${genderLabel(gender)} sneakers` : "Shop" };
}

/**
 * Male, Female or Kids: every brand, with brand as a filter. Unisex pairs
 * are listed under Male and Female.
 * @param {Object} props
 * @param {Promise<{ gender: string }>} props.params URL parameters (a Promise in Next.js 15)
 * @param {Promise<Record<string, string>>} props.searchParams Query parameters (a Promise in Next.js 15)
 */
export default async function GenderPage({ params, searchParams }) {
  const { gender } = await params;
  if (!isShopGender(gender)) {
    notFound();
  }

  const store = await getStorefront();
  const { current, query } = readCatalogParams((await searchParams) ?? {}, store);
  // The gender comes from the path, not a filter.
  delete current.gender;
  const [catalog, genderOnly] = await Promise.all([
    getCatalog({ ...query, gender }),
    getCatalog({ gender, limit: 0 }),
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
        pageSize={store.catalog.pageSize}
        emptyState={
          genderOnly.total === 0 ? (
            <NoResults bare title={`No ${genderLabel(gender).toLowerCase()} pairs listed yet.`} body="New pairs are added as they come in." actionLabel="Shop all pairs" />
          ) : undefined
        }
      />
    </Container>
  );
}
