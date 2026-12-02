import getCategories from "@/actions/get-categories";
import getCatalog from "@/actions/get-catalog";
import Navbar from "./navbar";

/**
 * Every brand with its pair count, from one catalog request (the brand facet),
 * however many brands there are. Sizes and newest pairs load in the menus on demand.
 */
const brandsOf = (categories, catalog) => {
  const counts = new Map((catalog.facets?.categories ?? []).map((c) => [c.id, c.count]));
  return categories.map((c) => ({ id: c.id, name: c.name, total: counts.get(c.id) ?? 0 }));
};

/**
 * Server component for the navbar: the shop's brands. Sign-in state is read in the
 * browser (navbar.jsx), so the page stays the same for everyone and cacheable.
 */
async function NavbarServer({ store, storeId }) {
  // One round trip: the brand counts don't need the category list first.
  const [categories, catalog] = await Promise.all([getCategories(storeId), getCatalog(storeId, { limit: 0 })]);
  const brands = brandsOf(categories, catalog);

  return <Navbar categories={categories} brands={brands} store={store} />;
}

export default NavbarServer;
