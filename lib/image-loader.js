/**
 * next/image loader: Cloudinary images are resized, format-negotiated
 * (AVIF/WebP) and compressed by Cloudinary's CDN, so they don't count
 * against Vercel's image optimisation quota and arrive smaller.
 *
 * Our step is appended after any transformations already in the URL
 * (logo trims, pads), so those still run first on the full image.
 * Other hosts and local files are served as they are.
 */

// Cloudinary transformation keys (w_, c_, e_ ...): tells a transformation segment from a folder name.
const TRANSFORM = /^(?:(?:a|ac|af|ar|b|bo|br|c|co|cs|d|dl|dn|dpr|du|e|eo|f|fl|fn|g|h|if|ki|l|o|p|pg|q|r|so|sp|t|u|vc|w|x|y|z)_[^,/]+)(?:,(?:a|ac|af|ar|b|bo|br|c|co|cs|d|dl|dn|dpr|du|e|eo|f|fl|fn|g|h|if|ki|l|o|p|pg|q|r|so|sp|t|u|vc|w|x|y|z)_[^,/]+)*$/;

export default function cloudinaryLoader({ src, width }) {
  const match = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/.exec(src);
  if (!match) {
    // Not Cloudinary: keep the width in the URL so each size is a distinct request.
    return src.startsWith("/") ? `${src}?w=${width}` : src;
  }

  const [, base, rest] = match;
  const parts = rest.split("/");
  let i = 0;
  while (i < parts.length - 1 && TRANSFORM.test(parts[i])) i += 1;

  // q_auto: Cloudinary picks the compression per image, which beats a fixed quality.
  const step = `f_auto,q_auto,c_limit,w_${width}`;
  return base + [...parts.slice(0, i), step, ...parts.slice(i)].join("/");
}
