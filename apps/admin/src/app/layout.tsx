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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const adapterData = getAdminAdapterData();
  const opsData = getAdminOpsData();
  const cfgData = getAdminConfigData();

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
          <TooltipProvider>
            <ToastProvider>
              <AdminStateProvider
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
        </ThemeProvider>
      </body>
    </html>
  );
}
