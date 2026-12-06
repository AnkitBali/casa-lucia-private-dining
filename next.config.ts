import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Photos edited in Sanity are served from its CDN and optimised by next/image.
  images: { remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }] },
  // The dashboard uploads photos through Server Actions (default limit 1 MB). Photos are capped at 4 MB.
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
  // The old embedded Sanity Studio moved to the custom dashboard.
  async redirects() {
    return [{ source: "/studio/:path*", destination: "/admin", permanent: true }];
  },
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
