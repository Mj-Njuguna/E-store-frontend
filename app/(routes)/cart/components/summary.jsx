"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useAuth, SignInButton } from "@clerk/nextjs";
import { CheckCircle2, Smartphone, XCircle } from "lucide-react";

import Button from "@/components/ui/button";
import useCart, { selectTotalCents } from "@/hooks/use-cart";
import { formatKES } from "@/lib/format";

// How often to poll for payment status (ms)
const POLL_INTERVAL = 4000;
// Give up polling after this many ms (2.5 minutes; the STK prompt expires at 3)
const POLL_TIMEOUT = 150000;
const PHONE_STORAGE_KEY = "mpesa-phone";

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

const API = process.env.NEXT_PUBLIC_API_URL;

export default function Summary({ onPricesSynced }) {
  const { userId } = useAuth();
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

  const pollTimer = useRef(null);
  const pollStart = useRef(null);

  const totalDue = Math.ceil(totalCents / 100);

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
      const res = await fetch(`${API}/products`, { cache: "no-store" });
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
      const res = await fetch(`${API}/mpesa/status/${checkoutRequestId}`, { cache: "no-store" });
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

    const normalised = normalisePhone(phone);
    if (!normalised) {
      setPhoneError("Enter a Safaricom number like 0712 345 678.");
      return;
    }

    try {
      localStorage.setItem(PHONE_STORAGE_KEY, normalised);
    } catch {
      /* storage unavailable */
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API}/mpesa/stkpush`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: normalised,
          // Only used by the backend to detect price changes; it charges its own total.
          amount: totalDue,
          userId,
          items: items.map((item) => ({ id: item.id, quantity: item.quantity || 1 })),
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

  const panel = "border border-ink bg-paper p-6 lg:sticky lg:top-24";

  if (step === STEPS.PENDING) {
    const progress = 1 - secondsLeft / (POLL_TIMEOUT / 1000);
    const mm = Math.floor(secondsLeft / 60);
    const ss = String(secondsLeft % 60).padStart(2, "0");
    return (
      <section aria-live="polite" className={panel}>
        <Smartphone size={36} aria-hidden="true" />
        <h2 className="width-wide mt-4 text-2xl font-black">Check your phone</h2>
        <p className="mt-2">
          We sent a payment prompt for <span className="tabular font-bold">{formatKES(paidAmount)}</span> to{" "}
          <span className="tabular font-bold">{phone}</span>.
        </p>
        <ol className="mt-5 space-y-2 text-[0.9375rem]">
          <li><span className="font-bold">1.</span> Unlock your phone and open the M-Pesa prompt.</li>
          <li><span className="font-bold">2.</span> Enter your M-Pesa PIN and confirm.</li>
        </ol>
        <div className="mt-6">
          <div className="h-2 w-full border border-ink bg-concrete" aria-hidden="true">
            <div className="h-full bg-box transition-[width] duration-1000 ease-linear" style={{ width: `${progress * 100}%` }} />
          </div>
          <p className="tabular mt-2 text-sm text-graphite">
            Waiting for your PIN. The prompt expires in {mm}:{ss}.
          </p>
        </div>
        <button type="button" onClick={reset} className="mt-6 text-sm font-semibold underline underline-offset-4">
          I didn&apos;t get a prompt
        </button>
      </section>
    );
  }

  if (step === STEPS.SUCCESS) {
    return (
      <section aria-live="polite" className={panel}>
        <CheckCircle2 size={36} className="text-mpesa" aria-hidden="true" />
        <h2 className="width-wide mt-4 text-2xl font-black">Payment received</h2>
        <p className="mt-2">
          You paid <span className="tabular font-bold">{formatKES(paidAmount)}</span> with M-Pesa. Your order is placed.
        </p>
        {receipt && (
          <p className="mt-4 border border-ink px-4 py-3">
            <span className="block text-sm text-graphite">M-Pesa receipt</span>
            <span className="tabular text-lg font-bold">{receipt}</span>
          </p>
        )}
        <p className="mt-4 text-sm text-graphite">You&apos;ll also get an M-Pesa confirmation SMS.</p>
        <Link href="/" className="mt-6 inline-flex border border-ink bg-box px-6 py-3.5 font-bold hover:bg-ink hover:text-paper">
          Keep shopping
        </Link>
      </section>
    );
  }

  if (step === STEPS.FAILED) {
    return (
      <section aria-live="polite" className={panel}>
        <XCircle size={36} className="text-box" aria-hidden="true" />
        <h2 className="width-wide mt-4 text-2xl font-black">Payment not completed</h2>
        <p className="mt-2">{statusMessage}</p>
        <Button onClick={reset} variant="ink" className="mt-6">Try again</Button>
      </section>
    );
  }

  // Idle with nothing to pay for: the page shows the empty-bag state instead.
  if (items.length === 0) return null;

  // Idle
  return (
    <section aria-labelledby="summary-title" className={panel}>
      <h2 id="summary-title" className="text-xl font-bold">Order summary</h2>

      <dl className="mt-4 space-y-2 text-[0.9375rem]">
        {items.map((item) => (
          <div key={item.id} className="flex justify-between gap-4">
            <dt className="product-name min-w-0 truncate">
              {item.name}
              {(item.quantity || 1) > 1 && <span className="tabular ml-1 text-graphite">×{item.quantity}</span>}
            </dt>
            <dd className="tabular shrink-0">{formatKES(Number(item.price) * (item.quantity || 1))}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 flex items-baseline justify-between border-t border-ink pt-4">
        <span className="font-semibold">Total</span>
        <span className="width-wide tabular text-3xl font-black">{formatKES(totalCents / 100)}</span>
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
        <form onSubmit={onCheckout} className="mt-6" noValidate>
          <label htmlFor="mpesa-phone" className="block font-semibold">M-Pesa number</label>
          <input
            id="mpesa-phone"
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
            className="tabular mt-2 w-full border border-ink bg-paper px-4 py-3 text-lg placeholder:text-graphite/70 focus:outline-none focus-visible:outline-box aria-[invalid=true]:border-box aria-[invalid=true]:bg-box/10"
          />
          {phoneError ? (
            <p id="mpesa-phone-error" className="mt-2 text-sm font-semibold">{phoneError}</p>
          ) : (
            <p id="mpesa-phone-hint" className="mt-2 text-sm text-graphite">The payment prompt goes to this number.</p>
          )}

          <Button type="submit" variant="mpesa" disabled={items.length === 0 || submitting} className="mt-5 w-full">
            {submitting ? "Sending prompt…" : `Pay ${formatKES(totalDue)} with M-Pesa`}
          </Button>
        </form>
      ) : (
        <div className="mt-6">
          <p className="text-graphite">Sign in to pay. Your bag is kept when you sign in.</p>
          <SignInButton mode="modal">
            <Button variant="ink" className="mt-4 w-full">Sign in to pay</Button>
          </SignInButton>
        </div>
      )}
    </section>
  );
}
