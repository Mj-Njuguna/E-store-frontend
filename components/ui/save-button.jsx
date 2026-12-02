"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { Heart } from "lucide-react";
import PropTypes from "prop-types";

import useIsMounted from "@/hooks/use-is-mounted";
import useSaved, { MAX_SAVED } from "@/hooks/use-saved";
import { saveOne, unsaveOne } from "@/lib/saved-api";
import { cn } from "@/lib/utils";

const SHAPES = {
  /** Product card: a 40 px square like the + button (position it with className). */
  card: "h-10 w-10",
  /** Product page, beside Add to bag. */
  square: "h-full min-h-12 w-14",
  /** Phone product bar. */
  bar: "h-12 w-12",
  /** Full width with words (sold-out product page). */
  wide: "h-14 w-full gap-2.5 px-6 text-[0.9375rem] font-bold",
};

/**
 * The heart: saves a product for later, or removes it. Signed out it is kept
 * on this device; signed in it is also saved to the account (and undone, with
 * a short message, if the account refuses).
 */
const SaveButton = ({ product, shape = "card", className }) => {
  const mounted = useIsMounted();
  const { isSignedIn, getToken } = useAuth();
  const saved = useSaved((s) => s.items.some((i) => i.productId === product.id));
  const [message, setMessage] = useState("");
  const timer = useRef(null);
  const on = mounted && saved;

  useEffect(() => () => clearTimeout(timer.current), []);

  const say = (text) => {
    setMessage(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(""), 3500);
  };

  const onClick = async () => {
    const store = useSaved.getState();
    const before = store.items.find((i) => i.productId === product.id);
    const now = store.toggle(product);
    if (now === null) return say(`You can keep up to ${MAX_SAVED} saved.`);
    if (!isSignedIn) return;
    const res = now ? await saveOne(getToken, product.id) : await unsaveOne(getToken, product.id);
    if (res?.ok) return;
    // The account didn't take it: put the heart back as it was.
    if (now) useSaved.getState().remove(product.id);
    else if (before) useSaved.getState().restore(before);
    say(res?.status === 409 && res.message ? res.message : now ? "Couldn't save it. Try again." : "Couldn't remove it. Try again.");
  };

  const label = on ? `Remove ${product.name} from saved` : `Save ${product.name}`;

  return (
    <div className={cn("z-10", shape === "wide" ? "relative w-full" : "", className)}>
      <button
        type="button"
        onClick={onClick}
        aria-pressed={on}
        aria-label={shape === "wide" ? undefined : label}
        className={cn(
          "relative flex items-center justify-center border border-ink transition-colors",
          on ? "bg-box text-on-box" : "bg-paper hover:bg-box hover:text-on-box",
          SHAPES[shape]
        )}
      >
        <Heart size={shape === "card" ? 18 : 20} strokeWidth={2} fill={on ? "currentColor" : "none"} aria-hidden="true" />
        {shape === "wide" && <span>{on ? "Saved for later" : "Save for later"}</span>}
      </button>
      <span
        role="status"
        className={cn(
          "pointer-events-none whitespace-nowrap bg-ink px-2 py-1 text-xs font-bold text-paper",
          shape === "wide" ? "mt-2 inline-block" : "absolute right-full top-1/2 mr-2 -translate-y-1/2",
          !message && "sr-only"
        )}
      >
        {message}
      </span>
    </div>
  );
};

SaveButton.propTypes = {
  product: PropTypes.shape({ id: PropTypes.string.isRequired, name: PropTypes.string }).isRequired,
  shape: PropTypes.oneOf(["card", "square", "bar", "wide"]),
  className: PropTypes.string,
};

export default SaveButton;
