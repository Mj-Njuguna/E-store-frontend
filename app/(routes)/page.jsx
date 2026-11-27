import getProducts from "@/actions/get-products";
import getCategories from "@/actions/get-categories";
import ShopBySize from "@/components/home/shop-by-size";
import BrandPanels from "@/components/home/brand-panels";
import HowToPay from "@/components/home/how-to-pay";
import NoResults from "@/components/ui/no-results";
import { availableEuSizes } from "@/lib/format";

export const revalidate = 60;

export default async function HomePage() {
  const [allProducts, categories] = await Promise.all([getProducts(), getCategories()]);

  // Featured pairs lead; the rest follow, newest first (API order).
  const products = [
    ...allProducts.filter((p) => p.isFeatured),
    ...allProducts.filter((p) => !p.isFeatured),
  ];

  if (products.length === 0) {
    return (
      <NoResults
        title="No pairs listed yet."
        body="New pairs are added as they come in. Check back soon."
      />
    );
  }

  return (
    <>
      <ShopBySize products={products} sizes={availableEuSizes(products)} />
      <BrandPanels categories={categories} products={products} />
      <HowToPay />
    </>
  );
}
