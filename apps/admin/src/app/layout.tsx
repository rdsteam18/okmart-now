import type { Metadata } from "next";
import {
  ADMIN_THEME_CONFIG,
  ThemeProvider,
  ThemeScript,
  ToastProvider,
  TooltipProvider,
} from "@okmart/ui";
import { getAdminPublicConfig } from "@/lib/env";
import "./globals.css";

const publicConfig = getAdminPublicConfig();

export const metadata: Metadata = {
  metadataBase: new URL(publicConfig.appUrl),
  title: "OKmart Now — Admin Panel",
  description: "Store management platform by DJP TECH",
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
          storageKey={ADMIN_THEME_CONFIG.storageKey}
          defaultMode={ADMIN_THEME_CONFIG.defaultMode}
        />
      </head>
      <body className="min-h-screen antialiased">
        <ThemeProvider baseConfig={ADMIN_THEME_CONFIG}>
          <TooltipProvider>
            <ToastProvider>{children}</ToastProvider>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
