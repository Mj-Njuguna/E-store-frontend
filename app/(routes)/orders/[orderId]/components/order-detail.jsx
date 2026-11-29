"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { Download } from "lucide-react";
import PropTypes from "prop-types";

import Skeleton from "@/components/ui/skeleton";
import useMyOrders, { downloadReceipt } from "@/hooks/use-my-orders";
import { formatKES } from "@/lib/format";
import { cn } from "@/lib/utils";

const when = (iso, withTime = true) =>
  iso
    ? new Intl.DateTimeFormat("en-KE", { day: "numeric", month: withTime ? "short" : "long", year: withTime ? undefined : "numeric", hour: withTime ? "2-digit" : undefined, minute: withTime ? "2-digit" : undefined }).format(new Date(iso))
    : "";

/** Headline for where the order is now. */
const headline = (o) => {
  if (o.payment !== "paid") return o.payment === "failed" ? "Payment not completed" : "Waiting for your payment";
  return { to_pack: "Paid. We're packing it.", dispatched: "On its way", ready: "Ready to collect", delivered: "Delivered", collected: "Collected" }[o.fulfillment] ?? "Paid";
};

/** One order: where it is, tracking, and the receipt to download. */
const OrderDetail = ({ orderId }) => {
  const { getToken } = useAuth();
  const { status, data: o } = useMyOrders(`/${orderId}`);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  if (status === "loading") return <Skeleton className="mt-6 h-96 w-full" />;
  if (status === "signed-out") return <p className="mt-6">Sign in with the account you paid with to see this order.</p>;
  if (status === "missing") return <p className="mt-6">This order isn&apos;t on your account. <Link href="/orders" className="font-semibold underline underline-offset-4">See your orders</Link></p>;
  if (status !== "ready") return <p className="mt-6 text-graphite">This order couldn&apos;t be loaded. Refresh to try again.</p>;

  const download = async () => {
    setError("");
    setDownloading(true);
    try {
      await downloadReceipt(getToken, o.id, o.ref);
    } catch (e) {
      setError(e.message);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      <div className="mt-1 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="width-extra text-display-md font-black">Order {o.ref}</h1>
          <p className="mt-2 text-graphite">
            {o.payment === "paid" ? <>Paid {when(o.paidAt ?? o.createdAt, false)}</> : <>Placed {when(o.createdAt, false)}</>}
            {o.mpesaReceipt && <>, M-Pesa receipt <span className="tabular font-bold text-ink">{o.mpesaReceipt}</span></>}
          </p>
        </div>
        {o.payment === "paid" && (
          <button
            type="button"
            onClick={download}
            disabled={downloading}
            className="inline-flex h-12 items-center justify-center gap-2.5 border-2 border-ink bg-paper px-5 font-bold hover:bg-ink hover:text-paper disabled:opacity-60"
          >
            <Download size={18} aria-hidden="true" />
            {downloading ? "Making your receipt…" : "Download receipt (PDF)"}
          </button>
        )}
      </div>
      {error && <p role="alert" className="mt-3 font-semibold">{error}</p>}

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-10">
        <section className="border-2 border-ink bg-paper p-5 sm:p-6" aria-live="polite">
          <h2 className="width-wide text-2xl font-black">{headline(o)}</h2>
          {o.delivery && (
            <p className="mt-2">
              {o.delivery.label}
              {o.delivery.address ? `, ${o.delivery.address}` : ""}.
              {o.tracking?.code && <> Tracking <span className="tabular font-bold">{o.tracking.code}</span>.</>}{" "}
              {o.tracking?.url && (
                <a href={o.tracking.url} target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-4">
                  Track your parcel
                </a>
              )}
            </p>
          )}
          {o.payment === "paid" && (
            <ol className={cn("mt-6 grid gap-3", o.steps.length >= 4 ? "sm:grid-cols-4" : "sm:grid-cols-3")}>
              {o.steps.map((s, i) => {
                const current = s.done && !o.steps[i + 1]?.done;
                return (
                  <li key={s.key} className={cn("border-t-[6px] pt-2.5", current ? "border-box" : s.done ? "border-ink" : "border-rule text-graphite")}>
                    <span className="block font-bold">{s.label}</span>
                    <span className="block text-sm text-graphite">{s.at ? when(s.at) : s.done ? "" : "Not yet"}</span>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        <section className="border-2 border-ink bg-paper">
          <div className="flex justify-between border-b border-ink px-5 py-3.5">
            <span className="font-bold">Receipt</span>
            <span className="text-sm text-graphite">Order {o.ref}</span>
          </div>
          <ul className="space-y-2 px-5 py-3.5">
            {o.items.map((i) => (
              <li key={`${i.productId}-${i.size}`} className="flex justify-between gap-4">
                <span className="capitalize">{i.name}, {i.size} x{i.quantity}</span>
                <span className="tabular shrink-0">{formatKES(i.lineTotal)}</span>
              </li>
            ))}
            {o.delivery && (
              <li className="flex justify-between gap-4 text-graphite">
                <span>{o.delivery.label}</span>
                <span className="tabular shrink-0">{o.delivery.fee ? formatKES(o.delivery.fee) : "Free"}</span>
              </li>
            )}
          </ul>
          <div className="flex items-baseline justify-between border-t border-ink px-5 py-3.5">
            <span className="font-bold">{o.payment === "paid" ? "Paid with M-Pesa" : "Total"}</span>
            <span className="width-wide tabular text-2xl font-black">{formatKES(o.amount)}</span>
          </div>
        </section>
      </div>
    </>
  );
};

OrderDetail.propTypes = { orderId: PropTypes.string.isRequired };

export default OrderDetail;
