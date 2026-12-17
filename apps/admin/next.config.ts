import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@okmart/config", "@okmart/domain", "@okmart/ui"],
};

export default nextConfig;
