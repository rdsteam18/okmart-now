import { FeatureProvider } from "@okmart/ui/features";
import { settings, localMode } from "@okmart/db/server";
import type { Metadata } from "next";
import {
  ADMIN_THEME_CONFIG,
  STOREFRONT_THEME_CONFIG,
  ThemeProvider,
  ThemeScript,
  ToastProvider,
  TooltipProvider,
} from "@okmart/ui";
import { AdminConfigProvider } from "@/components/config/admin-config-provider";
import { AdminOpsProvider } from "@/components/ops/admin-ops-provider";
import { AdminStateProvider } from "@/components/shell/admin-state-provider";
import { getAdminAdapterData } from "@/lib/adapters/admin-adapter";
import { getAdminConfigData } from "@/lib/adapters/config-adapter";
import { getAdminOpsData } from "@/lib/adapters/ops-adapter";
import { getAdminPublicConfig } from "@/lib/env";
import "./globals.css";

const publicConfig = getAdminPublicConfig();

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(publicConfig.appUrl),
  title: "OKmart Now — Admin Panel",
  description: "Store management platform by DJP TECH",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const adapterData = getAdminAdapterData();
  const opsData = getAdminOpsData();
  const cfgData = getAdminConfigData();

  const flags = await settings();
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript
          storageKey={ADMIN_THEME_CONFIG.storageKey}
          defaultMode={ADMIN_THEME_CONFIG.defaultMode}
        />
      </head>
      <body className="min-h-screen antialiased">
        <ThemeProvider baseConfig={ADMIN_THEME_CONFIG}>
          <FeatureProvider initial={flags}>
            <TooltipProvider>
              <ToastProvider>
                <AdminStateProvider
                  operationsReady={
                    localMode() ||
                    Boolean(
                      process.env.DATABASE_URL &&
                      process.env.ADMIN_AUTH_DATABASE_URL &&
                      process.env.OKMART_OWNER_EMAIL &&
                      process.env.BETTER_AUTH_SECRET,
                    )
                  }
                  isDemoMode={adapterData.isDemoMode}
                  config={adapterData.config}
                  roles={adapterData.roles}
                  initialNotifications={adapterData.notifications}
                >
                  <AdminOpsProvider initialSnapshot={opsData.snapshot}>
                    <AdminConfigProvider
                      initialConfigSnapshot={cfgData.snapshot}
                      defaultStorefrontTheme={STOREFRONT_THEME_CONFIG}
                      defaultAdminTheme={ADMIN_THEME_CONFIG}
                    >
                      {children}
                    </AdminConfigProvider>
                  </AdminOpsProvider>
                </AdminStateProvider>
              </ToastProvider>
            </TooltipProvider>
          </FeatureProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
