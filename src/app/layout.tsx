import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { checkoutConfig } from "@/lib/config";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: checkoutConfig.appName ?? "Checkout",
  icons: checkoutConfig.appIcon ? { icon: checkoutConfig.appIcon, apple: checkoutConfig.appIcon } : undefined,
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const htmlClassName = [geistSans.variable, checkoutConfig.defaultTheme === "dark" && "dark", "h-full antialiased"]
    .filter(Boolean)
    .join(" ");
  return (
    <html lang="en" className={htmlClassName}>
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
