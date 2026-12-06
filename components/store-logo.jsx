/* eslint-disable @next/next/no-img-element -- logos arrive pre-sized from Cloudinary at their own aspect ratio */
import PropTypes from "prop-types";

import { LOGO_SCALE } from "@/lib/logo";
import { cn } from "@/lib/utils";

const WIDE = { fontVariationSettings: '"wdth" 125' };
const SEMI_WIDE = { fontVariationSettings: '"wdth" 112' };

/**
 * The shop's logo in the style the owner picked in admin Settings
 * (box label, wordmark, monogram, symbol and name, or logo only).
 * Mirrors components/store-logo.tsx in the backend; keep them in step.
 *
 * Every dimension is in em, so `base` (px) times the owner's size choice scales the whole mark.
 * tone: "light" on the concrete header, "dark" on the black footer.
 * compact: below the sm breakpoint, marks with a symbol drop the name to save room.
 * fluid: the mark shrinks on narrow phones (down to 62% at 360px, full size from about 414px)
 * so the header's icons leave room for the whole name; long names still truncate.
 */
/** A px size, or with `fluid` a size that follows the screen width between 62% and 100% of it. */
const fontSizeOf = (px, fluid) =>
  fluid ? `clamp(${(px * 0.62).toFixed(2)}px, calc(${(px / 144).toFixed(4)} * 100vw - ${(px * 1.875).toFixed(2)}px), ${px}px)` : px;

const StoreLogo = ({ store, tone = "light", base = 20, compact = false, fluid = false, priority = false, className }) => {
  const { name, logo } = store;
  const dark = tone === "dark";
  const ink = dark ? "#FFFFFF" : "#000000";
  const size = base * (LOGO_SCALE[logo.size] ?? 1);
  const style = { fontSize: fontSizeOf(size, fluid), color: ink };

  const nameText = (
    <span style={SEMI_WIDE} className={cn("truncate font-extrabold leading-none tracking-tight", compact && "hidden sm:inline")}>
      {name}
    </span>
  );

  if ((logo.style === "image" || logo.style === "symbol") && logo.imageUrl) {
    const src = dark && logo.footer === "custom" && logo.darkImageUrl ? logo.darkImageUrl : logo.imageUrl;
    const img = (
      <img
        src={src}
        alt={logo.style === "image" ? name : ""}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        style={{ height: "1.8em" }}
        className={cn("block w-auto max-w-[12em] shrink-0 object-contain object-left", dark && logo.footer === "white" && "brightness-0 invert")}
      />
    );
    if (logo.style === "image") {
      return <span style={style} className={cn("inline-flex items-center", className)}>{img}</span>;
    }
    return (
      <span style={style} className={cn("inline-flex min-w-0 items-center gap-[0.5em]", className)}>
        {img}
        {nameText}
      </span>
    );
  }

  if (logo.style === "monogram") {
    return (
      <span style={style} className={cn("inline-flex min-w-0 items-center gap-[0.5em]", className)}>
        <span
          aria-hidden="true"
          className={cn("relative flex h-[1.8em] w-[1.8em] shrink-0 items-center justify-center", dark ? "bg-paper text-ink" : "bg-ink text-paper")}
        >
          <span style={SEMI_WIDE} className="text-[0.8em] font-black tracking-tight">{logo.monogram}</span>
          <span className="absolute right-0 top-0 h-0 w-0 border-l-[0.55em] border-t-[0.55em] border-l-transparent border-t-box" />
        </span>
        {compact ? (
          <>
            <span className="sr-only sm:hidden">{name}</span>
            {nameText}
          </>
        ) : (
          nameText
        )}
      </span>
    );
  }

  if (logo.style === "wordmark") {
    return (
      <span
        style={{ ...style, ...WIDE, fontSize: fontSizeOf(size * 1.2, fluid) }}
        className={cn("inline-flex min-w-0 items-baseline gap-[0.18em] font-black leading-none tracking-[-0.02em]", className)}
      >
        <span className="truncate">{name}</span>
        <span aria-hidden="true" className="h-[0.3em] w-[0.3em] shrink-0 bg-box" />
      </span>
    );
  }

  // Box label: the end of a shoebox. The default.
  return (
    <span
      style={{ ...style, borderColor: ink }}
      className={cn("inline-flex min-w-0 items-stretch border-2", dark ? "bg-transparent" : "bg-paper", className)}
    >
      <span style={WIDE} className="truncate px-[0.5em] pb-[0.15em] pt-[0.2em] font-black leading-[1.1] tracking-[-0.01em]">
        {name}
      </span>
      <span aria-hidden="true" className="w-[0.6em] shrink-0 border-l-2 bg-box" style={{ borderColor: ink }} />
    </span>
  );
};

StoreLogo.propTypes = {
  store: PropTypes.shape({
    name: PropTypes.string.isRequired,
    logo: PropTypes.shape({
      style: PropTypes.string,
      size: PropTypes.string,
      monogram: PropTypes.string,
      imageUrl: PropTypes.string,
      footer: PropTypes.string,
      darkImageUrl: PropTypes.string,
    }).isRequired,
  }).isRequired,
  tone: PropTypes.oneOf(["light", "dark"]),
  base: PropTypes.number,
  compact: PropTypes.bool,
  fluid: PropTypes.bool,
  priority: PropTypes.bool,
  className: PropTypes.string,
};

export default StoreLogo;
