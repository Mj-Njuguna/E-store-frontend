import Container from "@/components/ui/container";
import SavedList from "./components/saved-list";

export const metadata = { title: "Saved", robots: { index: false } };

/**
 * Saved items (the wishlist). The list lives in the shopper's browser and
 * account, so the page itself is the same for everyone and is cached; the
 * list renders in the browser.
 */
export default function SavedPage() {
  return (
    <Container className="pb-16 pt-8 sm:pt-12">
      <SavedList />
    </Container>
  );
}
