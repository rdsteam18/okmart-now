import { FeatureProvider } from "@okmart/ui/features";
import { settings } from "@okmart/db/server";
import type { Metadata } from "next";
import {
  STOREFRONT_THEME_CONFIG,
  ThemeProvider,
  ThemeScript,
  ToastProvider,
  TooltipProvider,
} from "@okmart/ui";
import { StorefrontShell } from "@/components/shell/storefront-shell";
import { getCheckoutAdapterData } from "@/lib/adapters/checkout-adapter";
import { getStorefrontShellConfig } from "@/lib/config/storefront-config";
import { getStorefrontPublicConfig } from "@/lib/env";
import "./globals.css";

const publicConfig = getStorefrontPublicConfig();

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  metadataBase: new URL(publicConfig.appUrl),
  title: "OKmart Now — Customer Storefront",
  description: "Grocery commerce platform by DJP TECH",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const shellConfig = getStorefrontShellConfig();
  const checkoutData = getCheckoutAdapterData();

  const flags = await settings();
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
          <FeatureProvider initial={flags}>
            <TooltipProvider>
              <ToastProvider>
                <StorefrontShell
                  config={shellConfig}
                  isDemoMode={checkoutData.isDemoMode}
                  checkoutConfig={checkoutData.config}
                >
                  {children}
                </StorefrontShell>
              </ToastProvider>
            </TooltipProvider>
          </FeatureProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
