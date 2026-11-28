import Link from "next/link";

import StoreLogo from "@/components/store-logo";
import Container from "@/components/ui/container";
import getCategories from "@/actions/get-categories";

/**
 * Site footer: brands, how payment works, credit.
 */
const Footer = async ({ store }) => {
  const categories = await getCategories();

  return (
    <footer className="mt-24 border-t border-ink bg-ink text-paper">
      <Container className="grid gap-10 py-14 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <StoreLogo store={store} tone="dark" base={34} className="max-w-full" />
          <p className="mt-4 max-w-sm text-paper/70">
            Sneakers listed by EU size. Pay with M-Pesa: you confirm the payment on your phone with your PIN.
          </p>
        </div>
        <nav aria-label="Brands">
          <p className="font-bold">Brands</p>
          <ul className="mt-3 space-y-2">
            {categories.map((category) => (
              <li key={category.id}>
                <Link href={`/category/${category.id}`} className="capitalize text-paper/70 hover:text-paper hover:underline">
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Shop">
          <p className="font-bold">Shop</p>
          <ul className="mt-3 space-y-2">
            <li><Link href="/" className="text-paper/70 hover:text-paper hover:underline">Shop by size</Link></li>
            <li><Link href="/search" className="text-paper/70 hover:text-paper hover:underline">Search</Link></li>
            <li><Link href="/cart" className="text-paper/70 hover:text-paper hover:underline">Your bag</Link></li>
          </ul>
        </nav>
      </Container>
      <Container className="border-t border-paper/20 py-6">
        <p className="text-sm text-paper/60">
          &copy; {new Date().getFullYear()} Designed and developed by Mj Njuguna. All rights reserved.
        </p>
      </Container>
    </footer>
  );
};

export default Footer;
