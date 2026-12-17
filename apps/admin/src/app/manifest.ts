import type { MetadataRoute } from "next";
import { ADMIN_THEME_CONFIG } from "@okmart/ui";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "OKmart Now — Admin Panel",
    short_name: "OKmart Admin",
    description:
      "Installable merchant administration console for OKmart Now (online grocery operations).",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: ADMIN_THEME_CONFIG.darkPalette.background,
    theme_color: ADMIN_THEME_CONFIG.darkPalette.surface,
    icons: [
      {
        src: "/icons/admin-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/admin-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icons/admin-icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
