import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { ToastProvider } from "@/components/toast";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "KavoraNews — Independent reporting from the island to the world",
    template: "%s · KavoraNews",
  },
  description:
    "KavoraNews is an independent digital newsroom covering politics, business, technology, sport, culture and climate. Read the day's reporting or sign in to the newsroom dashboard.",
  applicationName: "KavoraNews",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [{ url: "/icons/kavora-icon.png", type: "image/png" }],
    apple: [{ url: "/icons/kavora-icon.png" }],
  },
  openGraph: {
    title: "KavoraNews",
    description: "Independent reporting from the island to the world.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#11161f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-paper text-ink antialiased">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
