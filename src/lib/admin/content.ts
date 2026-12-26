import { photoPath } from "@/lib/images";
import type { Content, Review } from "@/lib/types";

/** Where each part of the content is kept in the repository, and what to call it in Arabic. */
export const FILES: Record<keyof Content, { path: string; label: string; commit: string }> = {
  catalog: { path: "src/data/catalog.json", label: "المنتجات والأقسام", commit: "products" },
  ideas: { path: "src/data/ideas.json", label: "تقدر تطلب إيه", commit: "custom ideas" },
  reviews: { path: "src/data/reviews.json", label: "رسائل العملاء", commit: "reviews" },
  site: { path: "src/data/site.json", label: "إعدادات الموقع", commit: "settings" },
  sizes: { path: "src/data/image-sizes.json", label: "الصور", commit: "photos" },
};
export const PARTS = Object.keys(FILES) as (keyof Content)[];

/** New photos waiting to be published, by their path under public/. */
export type NewFiles = Record<string, Blob>;

export const toJson = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`;
export const isSame = (a: unknown, b: unknown) => toJson(a) === toJson(b);
export const changedParts = (base: Content, content: Content) => PARTS.filter((part) => !isSame(base[part], content[part]));

/** A short id for new things. It ends up in file names and links. */
export const newId = (prefix: string) => `${prefix}-${crypto.randomUUID().slice(0, 8)}`;

/** Drops photos that were added and then removed again, so they never reach the repository. */
export function withoutLeftovers(base: Content, content: Content, files: NewFiles) {
  const photos = new Set(content.catalog.products.flatMap((p) => p.images.map((image) => image.id)));
  const sizes = Object.fromEntries(Object.entries(content.sizes).filter(([id]) => photos.has(id) || base.sizes[id]));
  const used = new Set([
    content.site.logo,
    content.site.logoSmall,
    ...content.ideas.groups.flatMap((group) => group.designs.map((design) => `/images/custom/${design.image}`)),
    ...Object.entries(sizes).flatMap(([id, size]) => size.widths.map((width) => photoPath(id, width))),
  ]);
  // A section cover may still name a photo that was dropped. Without one, the site shows the section's first photo.
  const categories = content.catalog.categories.map((c) => (c.cover.image && !sizes[c.cover.image] ? { ...c, cover: { image: "", focus: "50% 50%", zoom: 1 } } : c));
  return {
    content: { ...content, catalog: { ...content.catalog, categories }, sizes },
    files: Object.fromEntries(Object.entries(files).filter(([path]) => used.has(path))),
  };
}

/** The repository is public, so a message whose customer has not agreed yet never leaves this device. */
export const isPending = (review: Review) => !review.published && Boolean(review.text.trim() || review.author.trim());
const withReviews = (content: Content, reviews: Review[]): Content => ({ ...content, reviews: { ...content.reviews, reviews } });
export const withoutPending = (content: Content) => withReviews(content, content.reviews.reviews.filter((r) => !isPending(r)));

/** Puts the pending messages of a draft back into newer content, close to where they were. */
export function keepPending(content: Content, draft: Content) {
  const reviews = [...content.reviews.reviews];
  for (const [i, review] of draft.reviews.reviews.entries()) {
    if (isPending(review) && !reviews.some((r) => r.id === review.id)) reviews.splice(i, 0, review);
  }
  return withReviews(content, reviews);
}

/** Settles clashes with the published version of those parts only. The rest of the draft stays. */
export function takePublished(base: Content, draft: Content, published: Content, files: NewFiles) {
  const { content, clashes } = mergeDraft(base, withoutPending(draft), published);
  const settled = { ...content, ...Object.fromEntries(clashes.map((part) => [part, published[part]])) };
  const ready = withoutLeftovers(published, settled, files);
  return { base: published, published, content: keepPending(ready.content, draft), files: ready.files };
}

/**
 * Brings a draft up to date with what is published now. Parts nobody touched here take the published
 * version. Parts changed in both places keep the draft and are reported as clashes.
 */
export function mergeDraft(base: Content, draft: Content, published: Content) {
  const content = { ...published };
  const clashes: (keyof Content)[] = [];
  const keep = <Part extends keyof Content>(part: Part) => void (content[part] = draft[part]);
  for (const part of changedParts(base, draft)) {
    keep(part);
    if (!isSame(published[part], base[part]) && !isSame(published[part], draft[part])) clashes.push(part);
  }
  return { content, clashes };
}
