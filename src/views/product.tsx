import Link from "next/link";
import { OrderActions } from "@/components/order-actions";
import { ProductCard } from "@/components/product-card";
import { ProductGallery } from "@/components/product-gallery";
import { Stitch } from "@/components/stitch";
import { categoryName, occasions, relatedTo, site } from "@/lib/data";
import { priceLabel } from "@/lib/format";
import type { Product } from "@/lib/types";

export function ProductView({ product }: { product: Product }) {
  const suits = occasions.filter((o) => product.occasions.includes(o.id));

  return (
    <div className="shell pt-6 lg:pt-10">
      <nav aria-label="مكانك في الموقع" className="mb-4 text-sm text-cocoa">
        <ol className="flex flex-wrap gap-x-2">
          <li><Link href="/gallery" className="inline-block py-2 hover:text-bark">المعرض</Link></li>
          <li aria-hidden="true" className="py-2">/</li>
          <li><Link href={`/gallery?category=${product.category}`} className="inline-block py-2 hover:text-bark">{categoryName(product.category)}</Link></li>
        </ol>
      </nav>

      <article className="grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
        <ProductGallery images={product.images} name={product.name} />
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h1 className="text-5xl lg:text-6xl">{product.name}</h1>
          <p className="mt-4 text-lg whitespace-pre-line">{product.story}</p>
          <p className="mt-6 text-2xl font-semibold text-bark">{priceLabel(product.price)}</p>
          <p className="mt-1 mb-6 text-cocoa">
            بنعملها لك من الأول، فتقدر تغيّر الاسم أو اللون.
          </p>
          <OrderActions product={{ slug: product.slug, name: product.name }} tiktokUrl={site.contact.tiktokUrl} />
          {suits.length > 0 && (
            <p className="mt-8"><span className="font-semibold">تنفع هدية لـ: </span>{suits.map((o) => o.name).join("، ")}</p>
          )}
          <p className="cloth mt-6 rounded-2xl px-5 py-4 text-cocoa">بعد ما نخلصها بنصورها لك. توافق عليها الأول، وبعدين تتشحن.</p>
        </div>
      </article>

      <section className="mt-20 lg:mt-28" aria-labelledby="related">
        <Stitch />
        <h2 id="related" className="mt-10 mb-6 text-4xl">قطع شبهها</h2>
        <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4">
          {relatedTo(product).map((p) => <li key={p.slug}><ProductCard product={p} sizes="(min-width: 64rem) 18rem, 47vw" /></li>)}
        </ul>
      </section>
    </div>
  );
}
