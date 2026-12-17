import type { Metadata } from "next";
import {
  ADMIN_THEME_CONFIG,
  ThemeProvider,
  ThemeScript,
  ToastProvider,
  TooltipProvider,
} from "@okmart/ui";
import { AdminOpsProvider } from "@/components/ops/admin-ops-provider";
import { AdminStateProvider } from "@/components/shell/admin-state-provider";
import { getAdminAdapterData } from "@/lib/adapters/admin-adapter";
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
                  {children}
                </AdminOpsProvider>
              </AdminStateProvider>
            </ToastProvider>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
