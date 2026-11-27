import getCatalog from "@/actions/get-catalog";
import getCategories from "@/actions/get-categories";
import getStorefront, { HERO_DEFAULTS } from "@/actions/get-storefront";
import ShopBySize from "@/components/home/shop-by-size";
import BrandPanels from "@/components/home/brand-panels";
import HowToPay from "@/components/home/how-to-pay";
import NoResults from "@/components/ui/no-results";
import { readCatalogParams } from "@/lib/catalog-params";

export const revalidate = 60;

/**
 * Home page. The admin chooses which sections appear and in what order.
 * @param {Object} props
 * @param {Promise<Record<string, string>>} props.searchParams Query parameters (a Promise in Next.js 15)
 */
export default async function HomePage({ searchParams }) {
  const store = await getStorefront();
  const { current, query, page } = readCatalogParams((await searchParams) ?? {}, store);

  const sections = store.sections.length ? store.sections : ["size"];
  const needsBrandStrip = sections.includes("brands");

  const [catalog, categories, brandCatalog] = await Promise.all([
    getCatalog({ size: current.size, sort: query.sort, limit: query.limit }),
    needsBrandStrip ? getCategories() : Promise.resolve([]),
    // Brand panels show a few pairs per brand regardless of the size filter.
    needsBrandStrip ? getCatalog({ sort: "featured", limit: 60 }) : Promise.resolve(null),
  ]);

  if (catalog.total === 0 && !current.size) {
    return (
      <NoResults
        title="No pairs listed yet."
        body="New pairs are added as they come in. Check back soon."
        actionHref={null}
      />
    );
  }

  const hero = {
    title: store.hero.title || HERO_DEFAULTS.title,
    text: store.hero.text || HERO_DEFAULTS.text,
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
      <BrandPanels key="brands" categories={categories} products={brandCatalog.items.filter((p) => !p.isSold)} />
    ),
    pay: <HowToPay key="pay" />,
  };

  return <>{sections.map((section) => render[section] ?? null)}</>;
}
