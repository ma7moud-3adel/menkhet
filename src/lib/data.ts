import catalogJson from "@/data/catalog.json";
import ideasJson from "@/data/ideas.json";
import reviewsJson from "@/data/reviews.json";
import siteJson from "@/data/site.json";
import type { CartProduct, Category, IdeaGroup, Occasion, Product, Review } from "./types";

export const site = siteJson;
export const categories: Category[] = catalogJson.categories;
export const occasions: Occasion[] = catalogJson.occasions;
export const products = (catalogJson.products as Product[]).filter((p) => p.visible && p.images.length > 0);
export const ideaGroups: IdeaGroup[] = ideasJson.groups
  .map((group) => ({ ...group, designs: group.designs.filter((d) => d.visible) }))
  .filter((group) => group.designs.length > 0);

export const reviewsCopy = { intro: reviewsJson.intro, pendingNote: reviewsJson.pendingNote };
export const reviews = (reviewsJson.reviews as Review[]).filter((r) => r.published && r.text.trim());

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

export const cartProducts: CartProduct[] = products.map(({ slug, name, price, images }) => ({
  slug,
  name,
  price,
  image: images[0] ?? null,
}));
