import Container from "@/components/ui/container";
import CatalogView from "@/components/catalog/catalog-view";
import NoResults from "@/components/ui/no-results";
import getCatalog from "@/actions/get-catalog";
import getStorefront from "@/actions/get-storefront";
import { readCatalogParams } from "@/lib/catalog-params";

/**
 * @param {Object} props
 * @param {Promise<Record<string, string>>} props.searchParams Query parameters (a Promise in Next.js 15)
 */
export async function generateMetadata({ searchParams }) {
  const { q, query } = (await searchParams) ?? {};
  const term = q || query;
  return { title: term ? `Search: ${term}` : "Search" };
}

/**
 * Full search results: same filters, sort and paging as brand pages, plus a brand filter.
 * @param {Object} props
 * @param {Promise<Record<string, string>>} props.searchParams Query parameters (a Promise in Next.js 15)
 */
export default async function SearchPage({ searchParams }) {
  const store = await getStorefront();
  const { current, query } = readCatalogParams((await searchParams) ?? {}, store);
  const catalog = current.q ? await getCatalog(query) : null;

  return (
    <Container className="pt-12">
      {current.q ? (
        <>
          <p className="text-graphite">Results for</p>
          <h1 className="width-extra mt-1 text-display-md font-black">&ldquo;{current.q}&rdquo;</h1>
          <div className="mt-8">
            <CatalogView
              catalog={catalog}
              basePath="/search"
              current={current}
              defaultSort={store.catalog.defaultSort}
              pageSize={store.catalog.pageSize}
              fixed={{ q: current.q }}
              emptyState={
                catalog.total === 0 && !current.size && !current.color && !current.category && !current.minPrice && !current.maxPrice ? (
                  <NoResults
                    bare
                    title="No pairs match that search."
                    body="Check the spelling, or search a brand or model name like Jordan or Samba."
                    actionLabel="Shop by size instead"
                  />
                ) : undefined
              }
            />
          </div>
        </>
      ) : (
        <>
          <h1 className="width-extra text-display-md font-black">Search</h1>
          <p className="mt-3 max-w-md text-graphite">
            Use the search bar at the top to find pairs by brand, model or colour, for example Jordan, Samba or red.
          </p>
        </>
      )}
    </Container>
  );
}
