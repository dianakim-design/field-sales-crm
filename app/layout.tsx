import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import { AppShell } from "@/components/shell/app-shell";
import { DataProvider } from "@/components/data/data-provider";
import { ToastProvider } from "@/components/ui/toast";
import { isSandbox } from "@/lib/access";
import { SANDBOX_SEED } from "@/lib/sandbox/seed";
import { APP_DESCRIPTION, APP_NAME, APP_SHORT_NAME, BRAND } from "@/lib/brand";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: APP_NAME,
  description: APP_DESCRIPTION,
  applicationName: APP_NAME,
  // iOS home screen: open without Safari's bars. "default" keeps dark status bar text on the
  // cream page; "black-translucent" would draw white text over it.
  appleWebApp: { capable: true, title: APP_SHORT_NAME, statusBarStyle: "default" },
  formatDetection: { telephone: false },
  // Next writes the standard mobile-web-app-capable tag; older iOS versions only read this one.
  other: { "apple-mobile-web-app-capable": "yes" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: BRAND.bg,
};

export default function RootLayout({ children, modal }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the script below marks <html> before React starts.
    <html lang="en" className={`${dmSans.variable} antialiased`} suppressHydrationWarning>
      <head>
        {/* Inside an iframe (the portfolio embeds the demo), hide scrollbars so the 390px phone frame keeps its full width. */}
        <script dangerouslySetInnerHTML={{ __html: "if(window.self!==window.top)document.documentElement.dataset.framed=''" }} />
      </head>
      <body className="min-h-dvh bg-page font-sans text-ink">
        <ToastProvider>
          <DataProvider seed={isSandbox() ? SANDBOX_SEED : null}>
            <AppShell modal={modal}>{children}</AppShell>
          </DataProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
