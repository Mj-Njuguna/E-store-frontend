"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import NextImage from "next/image";
import { Maximize2 } from "lucide-react";
import PropTypes from "prop-types";

import { ArrowButtons, Counter } from "@/components/gallery/controls";
import useLazyOpen from "@/hooks/use-lazy-open";
import useSnapCarousel from "@/hooks/use-snap-carousel";
import { ImagePropType } from "@/types";
import { cn } from "@/lib/utils";

const loadLightbox = () => import("@/components/gallery/lightbox");
const Lightbox = dynamic(loadLightbox, { ssr: false });

/**
 * Product photos.
 * Desktop: a thumbnail rail (hover or click to show) beside a swipeable stage with arrows and a counter.
 * Phone: edge to edge, swipe with the next photo peeking in, and a segmented progress bar.
 * Any photo opens full screen with zoom. One photo: no controls, still opens full screen.
 */
const Gallery = ({ images = [], name = "" }) => {
  const count = images.length;
  const many = count > 1;
  const { ref, index, goTo, onScroll, onKeyDown } = useSnapCarousel(count);
  const [viewing, setViewing] = useState(null);
  // The full-screen viewer's code loads when a shopper reaches for a photo, or on first open.
  const { mounted: lightboxMounted, prefetch: prefetchLightbox } = useLazyOpen(viewing !== null, loadLightbox);

  if (count === 0) {
    return <div className="-mx-4 aspect-square border-y border-ink bg-[#ECEEEE] sm:mx-0 sm:border" />;
  }

  const alt = (i) => (i === 0 ? name : `${name}, photo ${i + 1} of ${count}`);

  return (
    <div className={cn(many && "lg:grid lg:grid-cols-[5.5rem_minmax(0,1fr)] lg:gap-4")}>
      {/* The strip spills 4px past its column with 4px padding: the selected
          thumbnail's outline sits outside it and would be clipped by the scroll box. */}
      {many && (
        <ul aria-label="Photos" className="no-scrollbar -m-1 hidden max-h-[calc(100vh-7.5rem)] flex-col gap-2.5 overflow-y-auto p-1 pr-2 lg:flex">
          {images.map((image, i) => (
            <li key={image.id}>
              <button
                type="button"
                onClick={() => goTo(i)}
                onPointerEnter={(e) => e.pointerType === "mouse" && goTo(i, true)}
                aria-label={`Show photo ${i + 1} of ${count}`}
                aria-current={index === i ? "true" : undefined}
                className={cn(
                  "relative block aspect-square w-full bg-[#ECEEEE] transition-[outline-color]",
                  index === i ? "border-2 border-ink outline outline-2 outline-offset-1 outline-box" : "border border-ink/30 hover:border-ink"
                )}
              >
                <NextImage fill src={image.url} alt="" sizes="88px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="relative" onPointerEnter={prefetchLightbox} onTouchStart={prefetchLightbox} onFocus={prefetchLightbox}>
        <div
          ref={ref}
          onScroll={onScroll}
          onKeyDown={many ? onKeyDown : undefined}
          tabIndex={many ? 0 : undefined}
          role={many ? "region" : undefined}
          aria-roledescription={many ? "carousel" : undefined}
          aria-label={many ? `${name} photos, use the arrow keys to move` : undefined}
          className={cn(
            "relative -mx-4 flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain border-y border-ink bg-paper [scrollbar-width:none] focus-visible:outline-box sm:mx-0 sm:border [&::-webkit-scrollbar]:hidden",
            many && "scroll-px-4 gap-2 px-4 sm:scroll-px-0 sm:gap-0 sm:px-0"
          )}
        >
          {images.map((image, i) => (
            <div
              key={image.id}
              data-slide
              role={many ? "group" : undefined}
              aria-roledescription={many ? "slide" : undefined}
              aria-label={many ? `${i + 1} of ${count}` : undefined}
              className={cn(
                "relative aspect-square shrink-0 snap-start bg-[#ECEEEE]",
                many ? "w-[88%] sm:w-full" : "w-full"
              )}
            >
              <button
                type="button"
                onClick={() => setViewing(i)}
                aria-label={`Open photo ${i + 1} full screen`}
                className="group absolute inset-0 cursor-zoom-in"
              >
                <NextImage
                  fill
                  priority={i === 0}
                  fetchPriority={i === 0 ? "high" : undefined}
                  src={image.url}
                  alt={alt(i)}
                  sizes="(min-width: 1024px) 50vw, 90vw"
                  className="object-cover"
                />
              </button>
            </div>
          ))}
        </div>

        {many && <Counter index={index} count={count} className="pointer-events-none absolute bottom-4 left-0 sm:left-4" />}
        {many && <ArrowButtons onPrev={() => goTo(index - 1)} onNext={() => goTo(index + 1)} className="absolute bottom-4 right-4 hidden sm:flex" />}
        <button
          type="button"
          onClick={() => setViewing(index)}
          aria-label="Open photos full screen"
          className="absolute right-4 top-4 hidden h-10 items-center gap-2 border border-ink bg-paper px-3 text-sm font-semibold transition-colors hover:bg-box hover:text-on-box sm:flex"
        >
          <Maximize2 size={16} aria-hidden="true" />
          Zoom
        </button>

        {many && (
          <div className="mt-2.5 flex gap-1 sm:hidden" aria-hidden="true">
            {images.map((image, i) => (
              <span key={image.id} className={cn("h-[3px] flex-1 transition-colors", i === index ? "bg-ink" : "bg-ink/20")} />
            ))}
          </div>
        )}
        <p className="sr-only" aria-live="polite">
          {many ? `Photo ${index + 1} of ${count}` : ""}
        </p>
      </div>

      {lightboxMounted && (
        <Lightbox
          images={images}
          name={name}
          startAt={viewing}
          onClose={(last) => {
            setViewing(null);
            if (typeof last === "number" && last !== index) goTo(last, true);
          }}
        />
      )}
    </div>
  );
};

Gallery.propTypes = {
  images: PropTypes.arrayOf(ImagePropType),
  name: PropTypes.string,
};

export default Gallery;
