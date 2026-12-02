"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useAuth, SignInButton } from "@clerk/nextjs";
import { Check, XCircle } from "lucide-react";

import Button from "@/components/ui/button";
import useCart, { bagProductsUrl, selectTotalCents } from "@/hooks/use-cart";
import { formatKES } from "@/lib/format";
import { cn } from "@/lib/utils";
import { refreshAfterPayment } from "../actions";
import DeliveryChoice from "./delivery-choice";
import useShop from "@/hooks/use-shop";
import { useWords } from "@/hooks/use-template";

// How often to poll for payment status (ms)
const POLL_INTERVAL = 4000;
// Give up polling after this many ms (2.5 minutes; the STK prompt expires at 3)
const POLL_TIMEOUT = 150000;
const PHONE_STORAGE_KEY = "mpesa-phone";
const DELIVERY_STORAGE_KEY = "delivery-details";

const STEPS = {
  IDLE: "idle",       // order summary + phone input
  PENDING: "pending", // STK push sent, waiting for the customer's PIN
  SUCCESS: "success", // payment confirmed
  FAILED: "failed",   // payment failed or timed out
};

/** Normalise a Kenyan phone number to 2547XXXXXXXX / 2541XXXXXXXX */
function normalisePhone(raw) {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0") && digits.length === 10) return "254" + digits.slice(1);
  if (digits.startsWith("254") && digits.length === 12) return digits;
  if (/^[71]/.test(digits) && digits.length === 9) return "254" + digits;
  return null;
}

/** "254712345678" -> "0712 345 678" */
function displayPhone(normalised) {
  const local = "0" + normalised.slice(3);
  return `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7)}`;
}

/**
 * Turn Daraja's result descriptions into a direction the shopper can act on.
 */
function explainFailure(message = "") {
  const m = message.toLowerCase();
  if (m.includes("cancel")) return "The payment prompt was cancelled on your phone. Nothing was charged.";
  if (m.includes("cannot be reached") || m.includes("ds timeout"))
    return "Your phone couldn't be reached. Check it's on and has signal, then try again.";
  if (m.includes("insufficient")) return "Your M-Pesa balance is too low for this order. Top up and try again.";
  if (m.includes("pin")) return "The M-Pesa PIN was wrong. Try again and enter your PIN carefully.";
  if (m.includes("timed out") || m.includes("expired"))
    return "The prompt expired before it was confirmed. Nothing was charged. Try again when your phone is in hand.";
  return message || "The payment didn't go through. Nothing was charged.";
}

/** Parse a response body that should be JSON but may be text/HTML. Never throws. */
async function readBody(res) {
  const text = await res.text().catch(() => "");
  try {
    return JSON.parse(text);
  } catch {
    return { message: text && text.length < 200 ? text : "" };
  }
}

/** This shop's API, read at call time (browser only). */
const api = () => useShop.getState().apiBase;

export default function Summary({ onPricesSynced }) {
  const w = useWords();
  const { userId, getToken } = useAuth();
  const items = useCart((state) => state.items);
  const totalCents = useCart(selectTotalCents);
  const removeAll = useCart((state) => state.removeAll);
  const syncPrices = useCart((state) => state.syncPrices);

  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [step, setStep] = useState(STEPS.IDLE);
  const [checkoutRequestId, setCheckoutRequestId] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [receipt, setReceipt] = useState("");
  const [paidAmount, setPaidAmount] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(POLL_TIMEOUT / 1000);
  const [submitting, setSubmitting] = useState(false);
  const deliveryOptions = useShop((state) => state.delivery);
  const [delivery, setDelivery] = useState({ optionId: "", name: "", phone: "", address: "" });
  const [deliveryError, setDeliveryError] = useState("");
  const [orderId, setOrderId] = useState(null);

  const pollTimer = useRef(null);
  const phoneRef = useRef(null);
  const pollStart = useRef(null);

  const chosenDelivery = deliveryOptions.find((o) => o.id === delivery.optionId) ?? null;
  const deliveryFee = chosenDelivery?.fee ?? 0;
  const totalDue = Math.ceil(totalCents / 100) + deliveryFee;

  // Remembered delivery details (this device only); the first option is preselected.
  useEffect(() => {
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(DELIVERY_STORAGE_KEY) || "{}") ?? {};
    } catch {
      /* storage unavailable */
    }
    setDelivery((d) => ({
      optionId: deliveryOptions.some((o) => o.id === saved.optionId) ? saved.optionId : deliveryOptions[0]?.id ?? "",
      name: saved.name ?? d.name,
      phone: saved.phone ?? d.phone,
      address: saved.address ?? d.address,
    }));
  }, [deliveryOptions]);

  const changeDelivery = (next) => {
    setDelivery(next);
    setDeliveryError("");
    try {
      localStorage.setItem(DELIVERY_STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable */
    }
  };

  /** What's missing from the delivery details, or "" when complete. */
  const deliveryProblem = () => {
    if (deliveryOptions.length === 0) return "";
    if (!chosenDelivery) return "Choose how it gets to you.";
    if (delivery.name.trim().length < 2) return "Enter the name for the delivery.";
    if (delivery.phone.replace(/\D/g, "").length < 9) return "Enter a phone number for the delivery.";
    if (chosenDelivery.destination !== "none" && delivery.address.trim().length < 3) {
      return chosenDelivery.destination === "station" ? "Enter your pick-up station or town." : "Enter your delivery address.";
    }
    return "";
  };

  // Remembered phone number
  useEffect(() => {
    try {
      const saved = localStorage.getItem(PHONE_STORAGE_KEY);
      if (saved) setPhone(displayPhone(saved));
    } catch {
      /* storage unavailable */
    }
  }, []);

  // Clean up polling on unmount
  useEffect(() => () => clearTimeout(pollTimer.current), []);

  // Countdown while waiting for the PIN
  useEffect(() => {
    if (step !== STEPS.PENDING) return undefined;
    const tick = setInterval(() => {
      const elapsed = Date.now() - (pollStart.current ?? Date.now());
      setSecondsLeft(Math.max(0, Math.round((POLL_TIMEOUT - elapsed) / 1000)));
    }, 1000);
    return () => clearInterval(tick);
  }, [step]);

  /** Refresh cart items with current prices/availability from the store. */
  const refreshPrices = useCallback(async () => {
    try {
      const res = await fetch(bagProductsUrl(api(), useCart.getState().items), { cache: "no-store" });
      if (!res.ok) return null;
      const fresh = await res.json();
      if (!Array.isArray(fresh)) return null;
      const result = syncPrices(fresh);
      onPricesSynced?.(result);
      return result;
    } catch {
      return null;
    }
  }, [syncPrices, onPricesSynced]);

  const pollStatus = async () => {
    if (Date.now() - pollStart.current > POLL_TIMEOUT) {
      setStep(STEPS.FAILED);
      setStatusMessage(explainFailure("timed out"));
      return;
    }

    try {
      const res = await fetch(`${api()}/mpesa/status/${checkoutRequestId}`, { cache: "no-store" });
      const data = await readBody(res);

      if (res.status === 404) {
        setStep(STEPS.FAILED);
        setStatusMessage(data.message || "We couldn't find this payment. Try again.");
        return;
      }

      if (res.ok && data.status === "completed") {
        setStep(STEPS.SUCCESS);
        setReceipt(data.receipt || "");
        removeAll();
        // The pairs just bought show as sold everywhere straight away.
        refreshAfterPayment(checkoutRequestId).catch(() => {});
        return;
      }

      if (res.ok && data.status === "failed") {
        setStep(STEPS.FAILED);
        setStatusMessage(explainFailure(data.message));
        return;
      }
    } catch {
      // Network hiccup: keep polling
    }
    pollTimer.current = setTimeout(pollStatus, POLL_INTERVAL);
  };

  // Start polling once we have a checkoutRequestId
  useEffect(() => {
    if (!checkoutRequestId) return;
    pollStart.current = Date.now();
    setSecondsLeft(POLL_TIMEOUT / 1000);
    pollTimer.current = setTimeout(pollStatus, POLL_INTERVAL);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkoutRequestId]);

  const onCheckout = async (event) => {
    event.preventDefault();
    if (!userId || items.length === 0 || submitting) return;

    const problem = deliveryProblem();
    if (problem) {
      setDeliveryError(problem);
      document.getElementById("delivery")?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }

    const normalised = normalisePhone(phone);
    if (!normalised) {
      setPhoneError("Enter a Safaricom number like 0712 345 678.");
      // The phone pay bar submits from the bottom of the screen: bring the field into view.
      phoneRef.current?.focus();
      phoneRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }

    try {
      localStorage.setItem(PHONE_STORAGE_KEY, normalised);
    } catch {
      /* storage unavailable */
    }

    setSubmitting(true);
    try {
      // The backend takes the shopper from this signed token, not from the body.
      const token = await getToken();
      const res = await fetch(`${api()}/mpesa/stkpush`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          phone: normalised,
          // Only used by the backend to detect price changes; it charges its own total.
          amount: totalDue,
          // Kept for backends that don't verify the token yet.
          userId,
          // One line per size; older lines without a size send the product id.
          items: items.map((item) => ({ variantId: item.variantId ?? undefined, id: item.id, quantity: item.quantity || 1 })),
          ...(chosenDelivery
            ? { delivery: { optionId: chosenDelivery.id, name: delivery.name.trim(), phone: delivery.phone.trim(), address: delivery.address.trim() } }
            : {}),
        }),
      });
      const data = await readBody(res);

      if (res.status === 409) {
        // Prices changed or a pair sold: refresh the bag and let the shopper review.
        await refreshPrices();
        setPhoneError("");
        setStatusMessage(data.message || "Your bag changed. Check the new total and pay again.");
        return;
      }

      if (!res.ok || !data.checkoutRequestId) {
        setStep(STEPS.FAILED);
        setStatusMessage(data.message || `The payment couldn't be started (error ${res.status}). Try again.`);
        return;
      }

      setPaidAmount(data.amount ?? totalDue);
      setOrderId(data.orderId ?? null);
      setStatusMessage("");
      setStep(STEPS.PENDING);
      setCheckoutRequestId(data.checkoutRequestId);
    } catch {
      setStep(STEPS.FAILED);
      setStatusMessage("You seem to be offline. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    clearTimeout(pollTimer.current);
    setStep(STEPS.IDLE);
    setCheckoutRequestId(null);
    setStatusMessage("");
    setPhoneError("");
  };

  const panel = "border-2 border-ink bg-paper";
  const count = items.reduce((n, item) => n + (item.quantity || 1), 0);
  const pairs = w.count(count);

  if (step === STEPS.PENDING) {
    const progress = 1 - secondsLeft / (POLL_TIMEOUT / 1000);
    const mm = Math.floor(secondsLeft / 60);
    const ss = String(secondsLeft % 60).padStart(2, "0");
    return (
      <section aria-live="polite" className={cn(panel, "p-6")}>
        <div className="flex items-center justify-between gap-4">
          <h2 className="width-wide text-2xl font-black">Check your phone</h2>
          <span className="width-wide tabular text-xl font-black" aria-hidden="true">
            {mm}:{ss}
          </span>
        </div>
        <p className="mt-2">
          We sent a prompt for <span className="tabular font-bold">{formatKES(paidAmount)}</span> to{" "}
          <span className="tabular font-bold">{phone}</span>.
        </p>
        <div className="mt-5 h-2 w-full border border-ink bg-concrete" aria-hidden="true">
          <div className="h-full bg-box transition-[width] duration-1000 ease-linear" style={{ width: `${progress * 100}%` }} />
        </div>
        <ol className="mt-5 space-y-2.5">
          <li className="flex items-center gap-3">
            <span className="flex h-7 w-7 items-center justify-center bg-ink text-paper">
              <Check size={15} strokeWidth={3} aria-hidden="true" />
            </span>
            Prompt sent
          </li>
          <li className="flex items-center gap-3 font-bold">
            <span className="flex h-7 w-7 items-center justify-center border-2 border-ink font-black">2</span>
            Enter your M-Pesa PIN on your phone
          </li>
          <li className="flex items-center gap-3 text-graphite">
            <span className="flex h-7 w-7 items-center justify-center border border-rule">3</span>
            Order placed
          </li>
        </ol>
        <p className="tabular mt-4 text-sm text-graphite">
          The prompt expires in {mm}:{ss}. Nothing is charged until you enter your PIN.
        </p>
        <button type="button" onClick={reset} className="mt-5 py-1 text-sm font-semibold underline underline-offset-4">
          I didn&apos;t get a prompt
        </button>
      </section>
    );
  }

  if (step === STEPS.SUCCESS) {
    return (
      <section aria-live="polite" className={panel}>
        <div className="p-6">
          <span className="flex h-11 w-11 items-center justify-center bg-mpesa text-paper">
            <Check size={24} strokeWidth={3} aria-hidden="true" />
          </span>
          <h2 className="width-wide mt-4 text-2xl font-black">Paid. Your order is placed.</h2>
          <p className="mt-2">
            You paid <span className="tabular font-bold">{formatKES(paidAmount)}</span> with M-Pesa.
          </p>
        </div>
        {receipt && (
          <div className="border-y border-ink px-6 py-3">
            <p className="text-sm text-graphite">M-Pesa receipt</p>
            <p className="width-wide tabular text-xl font-black">{receipt}</p>
          </div>
        )}
        <div className="p-6">
          <p className="text-sm text-graphite">You&apos;ll also get an M-Pesa confirmation SMS.</p>
          {orderId && (
            <Link
              href={`/orders/${orderId}`}
              className="mt-4 flex h-[3.25rem] items-center justify-center border border-ink bg-ink font-bold text-paper transition-colors hover:bg-box hover:text-on-box"
            >
              View order and receipt
            </Link>
          )}
          <Link
            href="/"
            className="mt-3 flex h-[3.25rem] items-center justify-center border border-ink bg-box font-bold text-on-box transition-colors hover:bg-ink hover:text-paper"
          >
            Keep shopping
          </Link>
        </div>
      </section>
    );
  }

  if (step === STEPS.FAILED) {
    return (
      <section aria-live="polite" className={cn(panel, "p-6")}>
        <XCircle size={36} className="text-box" aria-hidden="true" />
        <h2 className="width-wide mt-4 text-2xl font-black">Payment not completed</h2>
        <p className="mt-2">{statusMessage}</p>
        <Button onClick={reset} variant="ink" className="mt-6 w-full">Try again</Button>
      </section>
    );
  }

  // Idle with nothing to pay for: the page shows the empty-bag state instead.
  if (count === 0) return null;

  const payLabel = submitting ? "Sending prompt…" : `Pay ${formatKES(totalDue)} with M-Pesa`;
  const steps = ["We send a prompt to your phone", "Enter your M-Pesa PIN", "Order placed, receipt here and by SMS"];

  // Idle
  return (
    <>
      <section aria-labelledby="summary-title" className={panel}>
        {deliveryOptions.length > 0 && (
          <div className="border-b border-ink p-5 sm:p-6">
            <DeliveryChoice options={deliveryOptions} value={delivery} onChange={changeDelivery} error={deliveryError} disabled={submitting} />
          </div>
        )}
        <div className="p-5 sm:p-6">
          <h2 id="summary-title" className="sr-only">Payment</h2>
          <div className="hidden justify-between text-[0.9375rem] lg:flex">
            <span>{pairs}</span>
            <span className="tabular">{formatKES(totalCents / 100)}</span>
          </div>
          {chosenDelivery && (
            <div className="hidden justify-between text-[0.9375rem] lg:flex">
              <span>{chosenDelivery.label}</span>
              <span className="tabular">{deliveryFee ? formatKES(deliveryFee) : "Free"}</span>
            </div>
          )}
          <div className="flex items-baseline justify-between lg:mt-3.5 lg:border-t lg:border-ink lg:pt-3.5">
            <span className="font-bold">To pay</span>
            <span className="width-wide tabular text-3xl font-black leading-none sm:text-[2.5rem]">{formatKES(totalCents / 100 + deliveryFee)}</span>
          </div>
          {totalCents % 100 !== 0 && (
            <p className="mt-1 text-right text-sm text-graphite">M-Pesa charges whole shillings: {formatKES(totalDue)}</p>
          )}

          {statusMessage && (
            <p role="status" className="mt-4 border-l-4 border-box bg-concrete px-3 py-2 text-sm">
              {statusMessage}
            </p>
          )}

          {userId ? (
            <form id="mpesa-form" onSubmit={onCheckout} className="mt-5" noValidate>
              <label htmlFor="mpesa-phone" className="block font-bold">M-Pesa number</label>
              <input
                id="mpesa-phone"
                ref={phoneRef}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setPhoneError("");
                }}
                placeholder="0712 345 678"
                aria-invalid={Boolean(phoneError)}
                aria-describedby={phoneError ? "mpesa-phone-error" : "mpesa-phone-hint"}
                className="tabular mt-2 h-[3.25rem] w-full border border-ink bg-paper px-4 text-lg placeholder:text-graphite/70 focus:outline-none focus-visible:outline-box aria-[invalid=true]:border-box aria-[invalid=true]:bg-box/10"
              />
              {phoneError ? (
                <p id="mpesa-phone-error" className="mt-2 text-sm font-semibold">{phoneError}</p>
              ) : (
                <p id="mpesa-phone-hint" className="mt-2 text-sm text-graphite">We send the payment prompt to this number.</p>
              )}
              <Button type="submit" variant="mpesa" disabled={submitting} className="mt-4 hidden w-full lg:flex">
                {payLabel}
              </Button>
            </form>
          ) : (
            <div className="mt-5">
              <p className="text-graphite">Sign in to pay. Your bag is kept when you sign in.</p>
              <SignInButton mode="modal">
                <Button variant="ink" className="mt-4 hidden w-full lg:flex">Sign in to pay</Button>
              </SignInButton>
            </div>
          )}
        </div>

        <ol aria-label="How paying works" className="grid grid-cols-3 gap-3 border-t border-ink bg-concrete px-5 py-4 sm:px-6">
          {steps.map((text, i) => (
            <li key={text} className="flex flex-col gap-1">
              <span className="width-extra text-xl font-black leading-none" aria-hidden="true">{i + 1}</span>
              <span className="text-[0.8125rem] leading-snug">{text}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Phones and tablets: the total and the pay action stay in reach. */}
      <div className="fixed inset-x-0 bottom-0 z-20 flex items-center gap-3 border-t border-ink bg-paper px-4 py-3 lg:hidden">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-graphite">To pay, {pairs}</p>
          <p className="width-wide tabular text-[1.375rem] font-black leading-tight">{formatKES(totalDue)}</p>
        </div>
        {userId ? (
          <Button type="submit" form="mpesa-form" variant="mpesa" disabled={submitting} className="px-5 py-3.5">
            {submitting ? "Sending…" : "Pay with M-Pesa"}
          </Button>
        ) : (
          <SignInButton mode="modal">
            <Button variant="ink" className="px-5 py-3.5">Sign in to pay</Button>
          </SignInButton>
        )}
      </div>
    </>
  );
}
