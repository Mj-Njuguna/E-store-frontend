import Container from "@/components/ui/container";
import NoResults from "@/components/ui/no-results";
import ProductCard from "@/components/ui/product-card";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

/**
 * Score a product against a set of keywords.
 * Higher score = better match. Score of 0 = no match.
 */
function scoreProduct(product, keywords) {
  let score = 0;
  const name = product.name?.toLowerCase() ?? "";
  const category = product.category?.name?.toLowerCase() ?? "";

  for (const kw of keywords) {
    if (name === kw) score += 10;           // exact name match
    else if (name.startsWith(kw)) score += 7; // name starts with keyword
    else if (name.includes(kw)) score += 5;   // name contains keyword

    if (category === kw) score += 8;          // exact category match
    else if (category.includes(kw)) score += 3; // category contains keyword
  }

  return score;
}

/**
 * Try the dedicated search endpoint first.
 * If it doesn't exist (404) or fails, fall back to fetching all products
 * and scoring them client-side.
 */
async function searchProducts(query) {
  if (!query?.trim()) return [];

  const keywords = query.toLowerCase().trim().split(/\s+/).filter(Boolean);

  // --- Attempt 1: dedicated search endpoint ---
  try {
    const res = await fetch(
      `${API_URL}/products/search?query=${encodeURIComponent(query)}`,
      { cache: "no-store" }
    );

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) return data;
    }
  } catch {
    // endpoint doesn't exist or network error — fall through to fallback
  }

  // --- Attempt 2: fetch all products and score locally ---
  try {
    const res = await fetch(`${API_URL}/products`, { cache: "no-store" });
    if (!res.ok) return [];

    const allProducts = await res.json();
    if (!Array.isArray(allProducts)) return [];

    return allProducts
      .map((product) => ({ product, score: scoreProduct(product, keywords) }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .map(({ product }) => product);
  } catch {
    return [];
  }
}

/**
 * @param {Object} props
 * @param {Promise<{ query?: string }>} props.searchParams Query parameters (a Promise in Next.js 15)
 */
export default async function SearchPage({ searchParams }) {
  const { query = "" } = (await searchParams) ?? {};
  const products = await searchProducts(query);

  return (
    <Container className="pt-12">
      <form action="/search" role="search" className="flex max-w-2xl border border-ink bg-paper">
        <label htmlFor="search-page-input" className="sr-only">Search sneakers</label>
        <input
          id="search-page-input"
          name="query"
          type="search"
          defaultValue={query}
          placeholder="Search Jordan, Samba, Gazelle"
          className="min-w-0 flex-1 bg-transparent px-4 py-3 text-lg placeholder:text-graphite focus:outline-none"
        />
        <button type="submit" className="border-l border-ink bg-ink px-6 font-bold text-paper hover:bg-box hover:text-ink">
          Search
        </button>
      </form>

      {query && (
        <>
          <h1 className="width-extra mt-12 text-display-md font-black">
            &ldquo;{query}&rdquo;
          </h1>
          <p className="tabular mt-2 text-graphite" aria-live="polite">
            {products.length} {products.length === 1 ? "pair" : "pairs"} found
          </p>
        </>
      )}

      <div className="mt-8">
        {!query ? (
          <p className="text-graphite">Search by model or brand, for example Jordan, Air Force, Samba or Adidas.</p>
        ) : products.length === 0 ? (
          <NoResults
            bare
            title="No pairs match that search."
            body="Check the spelling, or search a brand or model name like Jordan or Samba."
            actionLabel="Shop by size instead"
          />
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
            {products.map((item) => (
              <li key={item.id}>
                <ProductCard data={item} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </Container>
  );
}

export async function generateMetadata({ searchParams }) {
  const { query = "" } = (await searchParams) ?? {};
  return { title: query ? `Search: ${query}` : "Search" };
}
