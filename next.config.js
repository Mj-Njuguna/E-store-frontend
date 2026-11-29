/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Cloudinary resizes and compresses on its CDN (see lib/image-loader.js).
    loader: "custom",
    loaderFile: "./lib/image-loader.js",
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "tailwindui.com" },
    ],
  },
};

module.exports = nextConfig;
