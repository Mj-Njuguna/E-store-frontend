import { auth } from "@clerk/nextjs/server";

import getCategories from "@/actions/get-categories";
import getCatalog from "@/actions/get-catalog";
import Navbar from "./navbar";

/**
 * Every brand with its pair count, from one catalog request (the brand facet),
 * however many brands there are. Sizes and newest pairs load in the menus on demand.
 */
const getBrands = async (categories) => {
  const catalog = await getCatalog({ limit: 0 });
  const counts = new Map((catalog.facets?.categories ?? []).map((c) => [c.id, c.count]));
  return categories.map((c) => ({ id: c.id, name: c.name, total: counts.get(c.id) ?? 0 }));
};

/**
 * Server component for the navbar
 */
async function NavbarServer({ store }) {
  const [{ userId }, categories] = await Promise.all([auth(), getCategories()]);
  const brands = await getBrands(categories);

  return <Navbar userId={userId} categories={categories} brands={brands} store={store} />;
}

export default NavbarServer;
