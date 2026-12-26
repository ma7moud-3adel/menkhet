"use client";

import { AnimatePresence } from "framer-motion";
import * as m from "framer-motion/m";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { pieces } from "@/lib/format";
import type { Category, Product } from "@/lib/types";
import { ProductCard } from "./product-card";

type Props = { products: Product[]; categories: Category[] };

/** Reads the category from the URL, so a filtered gallery can be shared as a link. */
export function FilteredGallery(props: Props) {
  const wanted = useSearchParams().get("category");
  return <Gallery {...props} category={props.categories.find((c) => c.id === wanted)?.id ?? ""} />;
}

export function Gallery({ products, categories, category }: Props & { category: string }) {
  const row = useRef<HTMLDivElement>(null);
  // On phones the row scrolls sideways, so a category that came from a link could be off-screen.
  useEffect(() => {
    row.current?.querySelector("[aria-pressed=true]")?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [category]);

  const choose = (id: string) => window.history.replaceState(null, "", id ? `?category=${id}` : window.location.pathname);
  const shown = products.filter((p) => !category || p.category === category);

  return (
    <>
      <div ref={row} role="group" aria-label="أقسام المعرض" className="scroll-x -mx-5 flex gap-2.5 px-5 py-1 md:mx-0 md:flex-wrap md:px-0">
        {[{ id: "", name: "الكل" }, ...categories].map(({ id, name }) => (
          <button key={id} type="button" className="chip" aria-pressed={category === id} onClick={() => choose(id)}>{name}</button>
        ))}
      </div>
      <p className="mt-6 mb-5 text-cocoa" role="status">{pieces(shown.length)}</p>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:gap-x-8 lg:gap-y-14">
        <AnimatePresence initial={false} mode="popLayout">
          {shown.map((product, i) => (
            <m.li key={product.slug} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
              <ProductCard heading="h2" product={product} eager={i === 0} sizes="(min-width: 64rem) 24rem, (min-width: 48rem) 31vw, 46vw" />
            </m.li>
          ))}
        </AnimatePresence>
      </ul>
    </>
  );
}
