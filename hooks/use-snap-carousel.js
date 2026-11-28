"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A native CSS scroll-snap carousel: swipe, trackpad and scrollbar all work,
 * and this keeps `index` in step with what is on screen.
 * Put `ref` on the scroller (position: relative) and `data-slide` on each slide.
 */
const useSnapCarousel = (count) => {
  const ref = useRef(null);
  const [index, setIndex] = useState(0);
  const frame = useRef(0);

  const slides = () => (ref.current ? Array.from(ref.current.querySelectorAll(":scope > [data-slide]")) : []);

  const onScroll = useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const el = ref.current;
      const all = slides();
      if (!el || all.length === 0) return;
      const start = all[0].offsetLeft;
      let best = 0;
      all.forEach((s, i) => {
        if (Math.abs(s.offsetLeft - start - el.scrollLeft) < Math.abs(all[best].offsetLeft - start - el.scrollLeft)) best = i;
      });
      setIndex(best);
    });
  }, []);

  /** Scroll to slide i (wraps around). `instant` skips the animation, e.g. for thumbnail hover. */
  const goTo = useCallback(
    (i, instant = false) => {
      const el = ref.current;
      const all = slides();
      if (!el || all.length === 0) return;
      const target = ((i % all.length) + all.length) % all.length;
      const wraps = target !== i; // last -> first or first -> last: jump rather than slide past every photo
      el.scrollTo({ left: all[target].offsetLeft - all[0].offsetLeft, behavior: instant || wraps || reducedMotion() ? "auto" : "smooth" });
      setIndex(target);
    },
    []
  );

  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  // Keep the index valid if the photo list changes.
  useEffect(() => setIndex((i) => Math.min(i, Math.max(count - 1, 0))), [count]);

  const onKeyDown = useCallback(
    (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goTo(index + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goTo(index - 1);
      }
    },
    [index, goTo]
  );

  return { ref, index, goTo, onScroll, onKeyDown };
};

export default useSnapCarousel;
