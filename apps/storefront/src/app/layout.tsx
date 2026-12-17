import type { Metadata } from "next";
import {
  STOREFRONT_THEME_CONFIG,
  ThemeProvider,
  ThemeScript,
  ToastProvider,
  TooltipProvider,
} from "@okmart/ui";
import { getStorefrontPublicConfig } from "@/lib/env";
import "./globals.css";

const publicConfig = getStorefrontPublicConfig();

export const metadata: Metadata = {
  metadataBase: new URL(publicConfig.appUrl),
  title: "OKmart Now — Customer Storefront",
  description: "Grocery commerce platform by DJP TECH",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript
          storageKey={STOREFRONT_THEME_CONFIG.storageKey}
          defaultMode={STOREFRONT_THEME_CONFIG.defaultMode}
        />
      </head>
      <body className="min-h-screen antialiased">
        <ThemeProvider baseConfig={STOREFRONT_THEME_CONFIG}>
          <TooltipProvider>
            <ToastProvider>{children}</ToastProvider>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
