import { cartProducts, site } from "@/lib/data";
import { CartDrawer } from "./cart-drawer";
import { Footer } from "./footer";
import { Header } from "./header";
import { MotionProvider } from "./motion-provider";
import { OrderDock } from "./order-dock";

/** Header, footer and cart around every public page. The dashboard's preview uses it too. */
export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <MotionProvider>
      <a href="#content" className="btn btn-honey fixed start-3 top-3 z-50 -translate-y-24 focus:translate-y-0">روح للمحتوى</a>
      <Header nav={site.navigation} logo={site.logoSmall} tiktok={{ handle: site.contact.tiktokHandle, url: site.contact.tiktokUrl }} slugs={cartProducts.map((p) => p.slug)} />
      <main id="content">{children}</main>
      <Footer />
      <OrderDock tiktokUrl={site.contact.tiktokUrl} />
      <CartDrawer products={cartProducts} />
    </MotionProvider>
  );
}
