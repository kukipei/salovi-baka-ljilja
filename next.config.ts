import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    serverActions: {
      // Scarf photos are uploaded through a server action (default: 1mb)
      bodySizeLimit: "4mb",
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "uammffvoekaggroxszln.supabase.co",
        port: "",
        pathname: "/storage/v1/object/public/scarves/**",
      },
    ],
    qualities: [100, 75, 80],
  },
};

export default nextConfig;
