import getCatalog from "@/actions/get-catalog";
import getCategories from "@/actions/get-categories";
import getStorefront, { heroDefaults } from "@/actions/get-storefront";
import { wordsOf } from "@/lib/templates";
import ShopBySize from "@/components/home/shop-by-size";
import BrandPanels from "@/components/home/brand-panels";
import HowToPay from "@/components/home/how-to-pay";
import NoResults from "@/components/ui/no-results";
import { readCatalogParams } from "@/lib/catalog-params";
import { pageParams, searchOf } from "@/lib/page-params";

export const revalidate = 60;

/**
 * Home page. The admin chooses which sections appear and in what order.
 * @param {Object} props
 * @param {Promise<{ store: string, q: string }>} props.params The shop and the catalog filters (see lib/route-query.js)
 */
export default async function HomePage({ params }) {
  const { storeId, q } = await pageParams(params);
  const store = await getStorefront(storeId);
  const w = wordsOf(store.template);
  const { current, query, page } = readCatalogParams(searchOf(q), store);

  const sections = store.sections.length ? store.sections : ["size"];
  const needsBrandStrip = sections.includes("brands");

  const [catalog, categories, brandCatalog] = await Promise.all([
    getCatalog(storeId, { size: current.size, sort: query.sort, limit: query.limit }),
    needsBrandStrip ? getCategories(storeId) : Promise.resolve([]),
    // Brand panels show a few pairs per brand regardless of the size filter.
    needsBrandStrip ? getCatalog(storeId, { sort: "featured", limit: 60 }) : Promise.resolve(null),
  ]);

  if (catalog.total === 0 && !current.size) {
    return (
      <NoResults
        title={`No ${w.items} listed yet.`}
        body={`New ${w.items} are added as they come in. Check back soon.`}
        actionHref={null}
      />
    );
  }

  const hero = {
    title: store.hero.title || heroDefaults(store.template).title,
    text: store.hero.text || heroDefaults(store.template).text,
  };

  const render = {
    size: (
      <ShopBySize
        key="size"
        hero={hero}
        items={catalog.items}
        total={catalog.total}
        sizes={catalog.facets.sizes}
        selected={current.size}
        page={page}
        pageSize={store.catalog.pageSize}
      />
    ),
    brands: brandCatalog && (
      <BrandPanels key="brands" template={store.template} categories={categories} products={brandCatalog.items.filter((p) => !p.isSold)} />
    ),
    pay: <HowToPay key="pay" template={store.template} />,
  };

  return <>{sections.map((section) => render[section] ?? null)}</>;
}
