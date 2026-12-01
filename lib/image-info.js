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
    const { input } = await res.json();
    const width = Number(input?.width);
    const height = Number(input?.height);
    return width > 0 && height > 0 ? { width, height } : null;
  } catch {
    return null;
  }
}
