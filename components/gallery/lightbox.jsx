"use client";

import { useEffect, useState } from "react";
import NextImage from "next/image";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { X, ZoomIn, ZoomOut } from "lucide-react";
import PropTypes from "prop-types";

import { ArrowButtons, Counter } from "@/components/gallery/controls";
import useSnapCarousel from "@/hooks/use-snap-carousel";
import { ImagePropType } from "@/types";
import { cn } from "@/lib/utils";

const ZOOM = 2.5;

/**
 * Full-screen photos on white. Swipe or use the arrows and arrow keys to move;
 * click or tap a photo to zoom in at that point, then move the pointer (or drag) to look around.
 * Closing hands back the photo you ended on, so the page gallery follows.
 */
const Lightbox = ({ images, name, startAt, onClose }) => {
  const open = startAt !== null && startAt !== undefined;
  const count = images.length;
  const many = count > 1;
  const { ref, index, goTo, onScroll, onKeyDown } = useSnapCarousel(count);
  const [zoom, setZoom] = useState(null); // { x, y } in % when zoomed in

  // Jump to the photo that was clicked once the dialog has laid out.
  useEffect(() => {
    if (!open) return undefined;
    setZoom(null);
    const id = requestAnimationFrame(() => goTo(startAt, true));
    return () => cancelAnimationFrame(id);
  }, [open, startAt, goTo]);

  useEffect(() => setZoom(null), [index]);

  // Keys work wherever focus is inside the viewer: arrows move, Escape zooms out first, then closes.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape" && zoom) {
        e.preventDefault();
        e.stopImmediatePropagation();
        setZoom(null);
      } else if (!zoom && many && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        onKeyDown(e);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open, zoom, many, onKeyDown]);

  const close = () => onClose(index);
  const at = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  };

  return (
    <Dialog open={open} onClose={close} className="relative z-[60]">
      <DialogPanel className="fixed inset-0 flex flex-col bg-paper">
        <div className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-ink px-4 sm:px-6">
          <DialogTitle className="product-name truncate font-bold">{name}</DialogTitle>
          <div className="flex items-center gap-3">
            {many && <Counter index={index} count={count} />}
            <button
              type="button"
              onClick={() => setZoom(zoom ? null : { x: 50, y: 50 })}
              aria-label={zoom ? "Zoom out" : "Zoom in"}
              aria-pressed={Boolean(zoom)}
              className="flex h-11 w-11 items-center justify-center border border-ink transition-colors hover:bg-box hover:text-on-box"
            >
              {zoom ? <ZoomOut size={20} aria-hidden="true" /> : <ZoomIn size={20} aria-hidden="true" />}
            </button>
            <button type="button" onClick={close} aria-label="Close photos" className="flex h-11 w-11 items-center justify-center border border-ink bg-ink text-paper">
              <X size={22} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="relative min-h-0 flex-1">
          <div
            ref={ref}
            onScroll={onScroll}
            className={cn(
              "relative flex h-full snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
              zoom ? "overflow-hidden" : "overflow-x-auto overscroll-x-contain"
            )}
          >
            {images.map((image, i) => {
              const zoomed = zoom && i === index;
              return (
                <div key={image.id} data-slide className="relative h-full w-full shrink-0 snap-start overflow-hidden">
                  <button
                    type="button"
                    aria-label={zoomed ? "Zoom out" : `Zoom in on photo ${i + 1}`}
                    onClick={(e) => setZoom(zoomed ? null : at(e))}
                    onPointerMove={(e) => zoomed && (e.pointerType === "mouse" || e.buttons) && setZoom(at(e))}
                    className={cn("absolute inset-0", zoomed ? "cursor-zoom-out touch-none" : "cursor-zoom-in")}
                  >
                    <span
                      className="absolute inset-4 block transition-transform duration-200 ease-out motion-reduce:transition-none sm:inset-8"
                      style={zoomed ? { transform: `scale(${ZOOM})`, transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
                    >
                      <NextImage
                        fill
                        src={image.url}
                        alt={i === 0 ? name : `${name}, photo ${i + 1} of ${count}`}
                        sizes="100vw"
                        quality={90}
                        className="object-contain"
                      />
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
          {many && !zoom && (
            <ArrowButtons onPrev={() => goTo(index - 1)} onNext={() => goTo(index + 1)} className="absolute bottom-6 right-6 hidden sm:flex" />
          )}
        </div>

        {many && (
          <ul aria-label="Photos" className="flex shrink-0 justify-center gap-2 overflow-x-auto border-t border-ink px-4 py-3">
            {images.map((image, i) => (
              <li key={image.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Show photo ${i + 1} of ${count}`}
                  aria-current={index === i ? "true" : undefined}
                  className={cn(
                    "relative block h-14 w-14 bg-[#ECEEEE]",
                    index === i ? "border-2 border-ink outline outline-2 outline-offset-1 outline-box" : "border border-ink/30"
                  )}
                >
                  <NextImage fill src={image.url} alt="" sizes="56px" className="object-cover" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <p className="sr-only" aria-live="polite">{many ? `Photo ${index + 1} of ${count}` : ""}</p>
      </DialogPanel>
    </Dialog>
  );
};

Lightbox.propTypes = {
  images: PropTypes.arrayOf(ImagePropType).isRequired,
  name: PropTypes.string,
  startAt: PropTypes.number,
  onClose: PropTypes.func.isRequired,
};

export default Lightbox;
