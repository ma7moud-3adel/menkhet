import type { Metadata, Viewport } from "next";
import { Alexandria, Aref_Ruqaa } from "next/font/google";
import { site } from "@/lib/data";
import { asset } from "@/lib/urls";
import "./globals.css";

// Only the Arabic files are preloaded. The browser still fetches the Latin ones when it meets them.
const display = Aref_Ruqaa({ subsets: ["arabic"], weight: "700", variable: "--font-aref", display: "swap" });
const body = Alexandria({ subsets: ["arabic"], variable: "--font-alexandria", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.title,
  description: site.description,
  applicationName: site.name,
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#FFFFFF", colorScheme: "light", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const linen = { "--linen": `url(${asset("/images/brand/linen.png")})` } as React.CSSProperties;
  return (
    <html lang="ar" dir="rtl" className={`${display.variable} ${body.variable}`} style={linen} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
