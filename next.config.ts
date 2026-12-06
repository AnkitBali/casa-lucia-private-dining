import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Photos edited in Sanity are served from its CDN and optimised by next/image.
  images: { remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }] },
  /* config options here */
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
