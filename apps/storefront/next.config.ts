import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@okmart/config", "@okmart/ui"],
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
