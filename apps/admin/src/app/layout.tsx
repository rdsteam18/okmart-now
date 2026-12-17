import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OKmart Now — Admin Panel",
  description: "Store management platform by DJP TECH",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
