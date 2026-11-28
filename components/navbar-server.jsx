import { auth } from "@clerk/nextjs/server";

import getCategories from "@/actions/get-categories";
import getCatalog from "@/actions/get-catalog";
import Navbar from "./navbar";

/** Per brand: pair count, EU sizes in stock and the 4 newest pairs, for the brand menus. */
const getBrandMenus = (categories) =>
  Promise.all(
    categories.map(async (category) => {
      const catalog = await getCatalog({ category: category.id, sort: "newest", limit: 4 });
      const sizes = catalog.facets?.sizeCounts ?? (catalog.facets?.sizes ?? []).map((value) => ({ value, count: 1 }));
      return {
        id: category.id,
        name: category.name,
        total: catalog.total ?? catalog.items.length,
        sizes,
        newest: catalog.items,
      };
    })
  );

/**
 * Server component for the navbar
 */
async function NavbarServer({ store }) {
  const [{ userId }, categories] = await Promise.all([auth(), getCategories()]);
  const brands = await getBrandMenus(categories);

  return <Navbar userId={userId} categories={categories} brands={brands} store={store} />;
}

export default NavbarServer;
