import type { MetadataRoute } from "next";
import { STOREFRONT_THEME_CONFIG } from "@okmart/ui";
import { getStorefrontShellConfig } from "@/lib/config/storefront-config";

export default function manifest(): MetadataRoute.Manifest {
  const shellConfig = getStorefrontShellConfig();

  return {
    name: `${shellConfig.storeName} — Grocery Storefront`,
    short_name: shellConfig.storeName.slice(0, 24),
    description:
      "Installable quick-commerce customer storefront PWA powered by OKmart Now.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: STOREFRONT_THEME_CONFIG.lightPalette.background,
    theme_color: STOREFRONT_THEME_CONFIG.lightPalette.primary,
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icons/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
