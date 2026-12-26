import Link from "next/link";
import { priceLabel } from "@/lib/format";
import type { Product } from "@/lib/types";
import { Photo } from "./photo";

type Props = { product: Product; sizes: string; eager?: boolean; heading?: "h2" | "h3" };

export function ProductCard({ product, sizes, eager, heading: Heading = "h3" }: Props) {
  const cover = product.images[0];
  return (
    // Prefetching a page also downloads its main photo, too costly for a grid on mobile data.
    <Link href={`/product/${product.slug}`} prefetch={false} className="group flex h-full flex-col">
      <div className="sewn aspect-4/5">
        {cover && <Photo id={cover.id} alt={cover.alt} sizes={sizes} eager={eager} className="size-full object-cover transition-transform duration-700 ease-calm group-hover:scale-[1.03]" />}
      </div>
      <Heading className="mt-3.5 font-body text-base leading-snug font-semibold sm:text-lg">{product.name}</Heading>
      <p className="mt-1 mb-3 text-sm text-cocoa">{priceLabel(product.price)}</p>
      <span className="mt-auto inline-flex min-h-10 items-center self-start rounded-full border-[1.5px] border-dashed border-caramel/60 px-4 text-sm font-medium text-bark transition-colors group-hover:border-solid group-hover:border-bark group-hover:bg-bark group-hover:text-paper">
        شوف القطعة
      </span>
    </Link>
  );
}
