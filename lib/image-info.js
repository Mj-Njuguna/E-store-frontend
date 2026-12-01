import "server-only";

/**
 * Width and height of a Cloudinary image, from its fl_getinfo endpoint
 * (cached a day). Lets a banner take the image's own shape before it loads,
 * so the page doesn't jump. Null for other hosts or when Cloudinary can't say.
 */
export async function getImageSize(url) {
  if (typeof url !== "string" || !/^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//.test(url)) return null;
  try {
    const res = await fetch(url.replace("/image/upload/", "/image/upload/fl_getinfo/"), { next: { revalidate: 86400 } });
    if (!res.ok) return null;
    // "output" is the size as delivered (after any transformation in the address); "input" the original.
    const { input, output } = await res.json();
    const width = Number(output?.width ?? input?.width);
    const height = Number(output?.height ?? input?.height);
    return width > 0 && height > 0 ? { width, height } : null;
  } catch {
    return null;
  }
}
