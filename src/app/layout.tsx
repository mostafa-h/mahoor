import "@fontsource-variable/archivo/wght.css";
import "@fontsource/barlow/400.css";
import "@fontsource/barlow/500.css";
import "@fontsource/barlow/600.css";
import "@fontsource/barlow/700.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import "@fontsource-variable/vazirmatn/wght.css";
import "./shapes.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = { title: "Nexus / ID", description: "Digital identity registration", robots: { index: false } };
export const viewport: Viewport = { themeColor: "#172B36", width: "device-width", initialScale: 1 };

export default function Layout({ children }: { children: React.ReactNode }) {
  // The language is remembered on the device, so <html lang dir> changes after loading.
  return <html lang="en" dir="ltr" suppressHydrationWarning><body>{children}</body></html>;
}
