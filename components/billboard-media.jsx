"use client";

import { useEffect, useRef, useState } from "react";
import Image, { getImageProps } from "next/image";
import { Pause, Play } from "lucide-react";
import PropTypes from "prop-types";

import { cn } from "@/lib/utils";

/** A small, pre-blurred copy for the side fill (its own address, so it isn't mistaken for the banner). */
const blurredUrl = (url) => url.replace("/image/upload/", "/image/upload/e_blur:800,w_400/");

/** Cloudinary picks the format and quality per browser; width suits the screen. */
const deliveryUrl = (url, width) =>
  url.replace(/\/video\/upload\//, `/video/upload/f_auto:video,q_auto,vc_auto,c_limit,w_${width}/`);

/**
 * A brand page banner. The image always renders first; a video, when the
 * store added one, fades in over it once it plays: muted, looping, only
 * while on screen, with a pause button (moving content over 5 seconds must
 * be pausable). People who turn off motion or use data saver keep the image
 * and never download the video.
 */
/**
 * Shape: the banner takes the image's own proportions, so the whole image
 * shows (no cropped logos or headlines), up to a height cap. A banner taller
 * than the cap keeps its full image, centred, and the sides are filled with a
 * soft blurred copy of it. Without a known size it falls back to a fixed
 * 16:9 / 3:1 frame, cropped to fit.
 *
 * Phones (under 640px): when the store added a phone image (e.g. 1080x720),
 * it replaces the banner there, in its own shape; the browser downloads only
 * the image for its screen. A phone image also means no video on phones (the
 * wide video wouldn't fit the taller frame).
 */
const PHONE_QUERY = "(max-width: 639px)";

/** The banner image, or a <picture> that swaps in the phone image under 640px. */
const BannerImage = ({ imageUrl, mobileImageUrl, contain }) => {
  const className = contain ? "object-contain" : "object-cover";
  if (!mobileImageUrl) {
    return <Image src={imageUrl} alt="" fill priority fetchPriority="high" sizes="(min-width: 1440px) 1360px, 100vw" className={className} />;
  }
  const common = { alt: "", fill: true, priority: true, fetchPriority: "high" };
  const { props: phone } = getImageProps({ ...common, src: mobileImageUrl, sizes: "100vw" });
  const { props: desktop } = getImageProps({ ...common, src: imageUrl, sizes: "(min-width: 1440px) 1360px, 100vw" });
  return (
    <picture>
      <source media={PHONE_QUERY} srcSet={phone.srcSet} sizes={phone.sizes} />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt="" comes from getImageProps */}
      <img {...desktop} className={className} />
    </picture>
  );
};

BannerImage.propTypes = { imageUrl: PropTypes.string.isRequired, mobileImageUrl: PropTypes.string, contain: PropTypes.bool };

const BillboardMedia = ({ imageUrl, videoUrl, size, mobileImageUrl, mobileSize, className }) => {
  const videoRef = useRef(null);
  const boxRef = useRef(null);
  const [src, setSrc] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  // Decide on the client whether to load the video at all.
  useEffect(() => {
    if (!videoUrl) return undefined;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const phone = window.matchMedia(PHONE_QUERY);
    const decide = () => {
      const saveData = Boolean(navigator.connection?.saveData);
      // With a phone image, phones show it instead of the (wide) video.
      const phoneImage = Boolean(mobileImageUrl) && phone.matches;
      setSrc(motion.matches || saveData || phoneImage ? null : deliveryUrl(videoUrl, window.innerWidth <= 640 ? 800 : 1600));
    };
    decide();
    motion.addEventListener?.("change", decide);
    phone.addEventListener?.("change", decide);
    return () => {
      motion.removeEventListener?.("change", decide);
      phone.removeEventListener?.("change", decide);
    };
  }, [videoUrl, mobileImageUrl]);

  // Play only while at least a quarter of the banner is on screen.
  useEffect(() => {
    const video = videoRef.current;
    const box = boxRef.current;
    if (!src || !video || !box) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !userPaused) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.25 }
    );
    io.observe(box);
    return () => io.disconnect();
  }, [src, userPaused]);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      setUserPaused(false);
      video.play().catch(() => {});
    } else {
      setUserPaused(true);
      video.pause();
    }
  };

  return (
    <div
      ref={boxRef}
      // Shape per screen: the phone image's on phones (when there is one), the banner's above.
      style={
        size
          ? {
              "--ar": `${size.width} / ${size.height}`,
              "--ar-phone": mobileImageUrl && mobileSize ? `${mobileSize.width} / ${mobileSize.height}` : `${size.width} / ${size.height}`,
            }
          : undefined
      }
      className={cn(
        // The border is an outline drawn over the image: a real border would take 1px off each
        // side inside the box, so a 3:1 image would no longer match the 3:1 box (1-2px of fill).
        "relative overflow-hidden bg-[#ECEEEE] outline outline-1 -outline-offset-1 outline-ink",
        // Full width always: with a set width, the height cap trims height only (the sides get the
        // blurred fill). 70vh lets a full-width 3:1 banner fit on laptops (it needs about 66%).
        size ? "w-full max-h-[min(70vh,32rem)] [aspect-ratio:var(--ar-phone)] sm:[aspect-ratio:var(--ar)]" : "aspect-[16/9] sm:aspect-[3/1]",
        className
      )}
    >
      {imageUrl && size && (
        // Fills the sides when the height cap leaves room; hidden behind the image otherwise.
        // Decorative, so it loads after the banner; not at all on phones that get their own phone image.
        <Image
          src={blurredUrl(imageUrl)}
          alt=""
          fill
          sizes="400px"
          aria-hidden="true"
          className={cn("scale-110 object-cover opacity-70 blur-xl", mobileImageUrl && "hidden sm:block")}
        />
      )}
      {imageUrl && <BannerImage imageUrl={imageUrl} mobileImageUrl={mobileImageUrl || undefined} contain={Boolean(size)} />}
      {src && (
        <>
          <video
            ref={videoRef}
            src={src}
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
            onPlaying={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            className={cn("absolute inset-0 h-full w-full transition-opacity duration-500", size ? "object-contain" : "object-cover", playing || userPaused ? "opacity-100" : "opacity-0")}
          />
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Pause video" : "Play video"}
            className="absolute bottom-3 right-3 z-10 flex h-11 w-11 items-center justify-center border border-ink bg-paper text-ink transition-colors hover:bg-box hover:text-on-box sm:bottom-4 sm:right-4"
          >
            {playing ? <Pause size={16} fill="currentColor" aria-hidden="true" /> : <Play size={16} fill="currentColor" aria-hidden="true" />}
          </button>
        </>
      )}
    </div>
  );
};

BillboardMedia.propTypes = {
  imageUrl: PropTypes.string,
  videoUrl: PropTypes.string,
  /** The phone image (optional) and its size: replaces the banner under 640px. */
  mobileImageUrl: PropTypes.string,
  mobileSize: PropTypes.shape({ width: PropTypes.number, height: PropTypes.number }),
  /** The image's { width, height } (lib/image-info.js); sets the banner's shape. */
  size: PropTypes.shape({ width: PropTypes.number, height: PropTypes.number }),
  className: PropTypes.string,
};

export default BillboardMedia;
