import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Only files in /public/images may be optimized (resized + converted to WebP/AVIF).
    // The ?v=… version stamp is added automatically (see lib/media.server.ts).
    localPatterns: [{ pathname: "/images/**" }],
    formats: ["image/avif", "image/webp"],
    qualities: [75],
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
