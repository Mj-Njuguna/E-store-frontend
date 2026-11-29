import Container from "@/components/ui/container";
import OrdersList from "./components/orders-list";

export const metadata = { title: "Your orders", robots: { index: false } };

/** The signed-in shopper's orders (loaded in the browser with their sign-in). */
export default function OrdersPage() {
  return (
    <Container className="pb-8 pt-10 sm:pt-12">
      <h1 className="width-extra text-display-lg font-black">Your orders</h1>
      <OrdersList />
    </Container>
  );
}
