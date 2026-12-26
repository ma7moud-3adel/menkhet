import type { Metadata, Viewport } from "next";
import { Alexandria, Aref_Ruqaa } from "next/font/google";
import { CartDrawer } from "@/components/cart-drawer";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { JsonLd } from "@/components/json-ld";
import { MotionProvider } from "@/components/motion-provider";
import { OrderDock } from "@/components/order-dock";
import { cartProducts, site } from "@/lib/data";
import { organizationSchema, websiteSchema } from "@/lib/seo";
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
      <body>
        <a href="#content" className="btn btn-honey fixed start-3 top-3 z-50 -translate-y-24 focus:translate-y-0">روح للمحتوى</a>
        <MotionProvider>
          <Header nav={site.navigation} logo={site.logoSmall} tiktok={{ handle: site.contact.tiktokHandle, url: site.contact.tiktokUrl }} slugs={cartProducts.map((p) => p.slug)} />
          <main id="content">{children}</main>
          <Footer />
          <OrderDock tiktokUrl={site.contact.tiktokUrl} />
          <CartDrawer products={cartProducts} />
        </MotionProvider>
        <JsonLd data={organizationSchema} />
        <JsonLd data={websiteSchema} />
      </body>
    </html>
  );
}
