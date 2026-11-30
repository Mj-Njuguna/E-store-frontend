"use client";

import Image from "next/image";
import Link from "next/link";
import { SignInButton } from "@clerk/nextjs";

import Skeleton from "@/components/ui/skeleton";
import useMyOrders from "@/hooks/use-my-orders";
import { formatKES } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useWords } from "@/hooks/use-template";

const date = (iso) => new Intl.DateTimeFormat("en-KE", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));

/** The shopper's orders, newest first, each linking to its page and receipt. */
const OrdersList = () => {
  const w = useWords();
  const { status, data } = useMyOrders("");

  if (status === "loading") {
    return (
      <div className="mt-8 space-y-3" aria-busy="true">
        {[0, 1, 2].map((i) => <Skeleton key={i} className="h-28 w-full" />)}
      </div>
    );
  }
  if (status === "signed-out") {
    return (
      <div className="mt-8 max-w-md border-2 border-ink bg-paper p-6">
        <p className="width-wide text-xl font-black">Sign in to see your orders.</p>
        <p className="mt-2 text-graphite">Use the same account you paid with.</p>
        <SignInButton mode="modal">
          <button type="button" className="mt-5 h-12 w-full bg-ink font-bold text-paper hover:bg-box hover:text-on-box">Sign in</button>
        </SignInButton>
      </div>
    );
  }
  if (status !== "ready") return <p className="mt-8 text-graphite">Your orders couldn&apos;t be loaded. Refresh to try again.</p>;
  if (data.length === 0) {
    return (
      <div className="mt-8 max-w-md">
        <p className="width-wide text-xl font-black">No orders yet.</p>
        <Link href="/" className="mt-4 inline-flex h-12 items-center border border-ink bg-box px-6 font-bold text-on-box hover:bg-ink hover:text-paper">{w.simple ? `Find ${w.items}` : `Find ${w.items} in your size`}</Link>
      </div>
    );
  }

  return (
    <ul className="mt-8 border-t-2 border-ink">
      {data.map((o) => (
        <li key={o.id} className="border-b border-ink">
          <Link href={`/orders/${o.id}`} className="grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-4 py-4 hover:bg-paper sm:grid-cols-[5.5rem_minmax(0,1fr)_10rem_auto] sm:px-2">
            <span className="relative block aspect-square border border-ink bg-[#ECEEEE]">
              {o.items[0]?.image && <Image src={o.items[0].image} alt="" fill sizes="88px" className="object-cover" />}
            </span>
            <span className="min-w-0">
              <span className="width-wide block text-lg font-black">Order {o.ref}</span>
              <span className="block truncate text-sm capitalize text-graphite">
                {o.items.map((i) => `${i.name} ${i.size}`).join(", ")}
              </span>
              <span className="block text-sm text-graphite">{date(o.paidAt ?? o.createdAt)}</span>
            </span>
            <span className="hidden sm:block">
              <span className={cn("inline-block px-2 py-0.5 text-sm font-bold", o.payment === "paid" ? "bg-ink text-paper" : "border border-ink")}>
                {o.payment === "paid" ? o.status || "Paid" : "Waiting for payment"}
              </span>
            </span>
            <span className="width-wide tabular text-right font-black">{formatKES(o.amount)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
};

export default OrdersList;
