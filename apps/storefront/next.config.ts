import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: [
    "@okmart/db",
    "@okmart/config",
    "@okmart/domain",
    "@okmart/ui",
  ],
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
