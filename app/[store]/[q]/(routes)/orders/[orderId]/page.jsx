import Link from "next/link";

import Container from "@/components/ui/container";
import OrderDetail from "./components/order-detail";

export const metadata = { title: "Your order", robots: { index: false } };

export async function generateStaticParams() {
  return [];
}

/**
 * @param {Object} props
 * @param {Promise<{ orderId: string }>} props.params URL parameters (a Promise in Next.js 15)
 */
export default async function OrderPage({ params }) {
  const { orderId } = await params;
  return (
    <Container className="pb-8 pt-10 sm:pt-12">
      <Link href="/orders" className="text-graphite hover:text-ink hover:underline">Your orders</Link>
      <OrderDetail orderId={orderId} />
    </Container>
  );
}
