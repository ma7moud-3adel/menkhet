import catalogJson from "@/data/catalog.json";
import ideasJson from "@/data/ideas.json";
import reviewsJson from "@/data/reviews.json";
import type { CartProduct, Content, Product } from "./types";

export { site } from "./site";

type Source = Pick<Content, "catalog" | "ideas" | "reviews">;

/** Decides what the public sees: no hidden pieces, no piece without a photo, no empty section. */
function publicContent({ catalog, ideas, reviews: file }: Source) {
  const products = catalog.products.filter((p) => p.visible && p.images.length > 0);
  return {
    products,
    occasions: catalog.occasions,
    categories: catalog.categories.flatMap((category) => {
      const first = products.find((p) => p.category === category.id)?.images[0];
      if (!first) return [];
      return [category.cover.image ? category : { ...category, cover: { ...category.cover, image: first.id } }];
    }),
    ideaGroups: ideas.groups
      .map((group) => ({ ...group, designs: group.designs.filter((d) => d.visible) }))
      .filter((group) => group.designs.length > 0),
    reviews: file.reviews.filter((r) => r.published && r.text.trim()),
    reviewsCopy: { intro: file.intro, pendingNote: file.pendingNote },
    cartProducts: products.map(({ slug, name, price, images }): CartProduct => ({ slug, name, price, image: images[0] ?? null })),
  };
}

export let { products, occasions, categories, ideaGroups, reviews, reviewsCopy, cartProducts } = publicContent({
  catalog: catalogJson,
  ideas: ideasJson,
  reviews: reviewsJson,
} as unknown as Source);

/** Only for the dashboard's preview, see lib/preview.ts. */
export function setContent(source: Source) {
  ({ products, occasions, categories, ideaGroups, reviews, reviewsCopy, cartProducts } = publicContent(source));
}

export function findProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

export function categoryName(id: string) {
  return categories.find((c) => c.id === id)?.name ?? "";
}

export function relatedTo(product: Product, count = 4) {
  const score = (p: Product) =>
    (p.category === product.category ? 3 : 0) + p.occasions.filter((o) => product.occasions.includes(o)).length;
  return products
    .filter((p) => p.slug !== product.slug)
    .sort((a, b) => score(b) - score(a))
    .slice(0, count);
}
