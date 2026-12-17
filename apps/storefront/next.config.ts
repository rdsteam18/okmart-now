import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@okmart/config", "@okmart/ui"],
};

export default nextConfig;
