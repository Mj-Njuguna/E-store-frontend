import Container from "@/components/ui/container";
import CatalogView from "@/components/catalog/catalog-view";
import NoResults from "@/components/ui/no-results";
import getCatalog from "@/actions/get-catalog";
import getStorefront from "@/actions/get-storefront";
import { readCatalogParams } from "@/lib/catalog-params";
import { pageParams, searchOf } from "@/lib/page-params";
import { wordsOf } from "@/lib/templates";

export async function generateStaticParams() {
  return [];
}

/**
 * @param {Object} props
 * @param {Promise<{ store: string, q: string }>} props.params The shop and the search (see lib/route-query.js)
 */
export async function generateMetadata({ params }) {
  const { q } = await pageParams(params);
  const search = searchOf(q);
  const term = search.q || search.query;
  return { title: term ? `Search: ${term}` : "Search" };
}

/**
 * Full search results: same filters, sort and paging as brand pages, plus a brand filter.
 * @param {Object} props
 * @param {Promise<{ store: string, q: string }>} props.params The shop and the search (see lib/route-query.js)
 */
export default async function SearchPage({ params }) {
  const { storeId, q } = await pageParams(params);
  const store = await getStorefront(storeId);
  const w = wordsOf(store.template);
  const { current, query } = readCatalogParams(searchOf(q), store);
  const catalog = current.q ? await getCatalog(storeId, query) : null;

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
              template={store.template}
              pageSize={store.catalog.pageSize}
              fixed={{ q: current.q }}
              emptyState={
                catalog.total === 0 && !current.size && !current.color && !current.category && !current.minPrice && !current.maxPrice ? (
                  <NoResults
                    bare
                    title={`No ${w.items} match that search.`}
                    body={w.shoe ? "Check the spelling, or search a brand or model name like Jordan or Samba." : `Check the spelling, or search a ${w.group} or product name.`}
                    actionLabel={w.simple ? "Shop everything instead" : "Shop by size instead"}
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
            {w.shoe ? "Use the search bar at the top to find pairs by brand, model or colour, for example Jordan, Samba or red." : `Use the search bar at the top to find ${w.items} by name, ${w.group} or colour.`}
          </p>
        </>
      )}
    </Container>
  );
}
