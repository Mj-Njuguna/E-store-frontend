// Basic security headers on every response. Neither app is meant to be framed
// (stops clickjacking on admin actions and checkout).
// Content Security Policy: where the storefront may load code, images and data from.
// Next.js needs inline scripts (no nonces: nonces would turn off cached pages).
const clerkHost = (() => {
  // pk_test_<base64("alive-sloth-93.clerk.accounts.dev$")> -> that host.
  try {
    const key = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";
    const host = Buffer.from(key.split("_")[2] ?? "", "base64").toString("utf8").replace(/\$$/, "");
    return /^[a-z0-9.-]+$/i.test(host) ? `https://${host}` : "";
  } catch {
    return "";
  }
})();
const backend = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_API_URL ?? "").origin;
  } catch {
    return "";
  }
})();
const clerk = [clerkHost, "https://*.clerk.accounts.dev", "https://clerk-telemetry.com"].filter(Boolean).join(" ");
const dev = process.env.NODE_ENV === "development";
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""} ${clerk} https://challenges.cloudflare.com https://vercel.live`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://res.cloudinary.com https://img.clerk.com",
  "media-src 'self' https://res.cloudinary.com",
  "font-src 'self' data:",
  `connect-src 'self' ${backend} ${clerk} https://vercel.live`,
  `frame-src ${clerk} https://challenges.cloudflare.com https://vercel.live`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const SECURITY_HEADERS = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: CSP },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [{ source: "/(.*)", headers: SECURITY_HEADERS }];
  },
  images: {
    // Cloudinary resizes and compresses on its CDN (see lib/image-loader.js).
    loader: "custom",
    loaderFile: "./lib/image-loader.js",
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
  },
  experimental: {
    // Import only the framer-motion parts in use (lucide and Headless UI are on Next's default list).
    optimizePackageImports: ["framer-motion"],
  },
};

module.exports = nextConfig;
