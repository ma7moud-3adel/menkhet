import { internationalPhone, isValidPhone } from "@/lib/format";
import { photoPath } from "@/lib/images";
import type { Content } from "@/lib/types";
import type { NewFiles } from "./content";

export type Section = "products" | "categories" | "reviews" | "ideas" | "settings";
/** `item` is the position of the product or idea group to open. */
export type Problem = { text: string; section: Section; item?: number };

export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isHttps(value: string) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

/** Everything that would leave the public site broken or misleading. */
export function findProblems({ catalog, ideas, reviews, site }: Content): Problem[] {
  const problems: Problem[] = [];
  const slugs = catalog.products.map((p) => p.slug);

  for (const [item, { slug, name, category, price, visible, images }] of catalog.products.entries()) {
    const add = (text: string) => problems.push({ text: `${name.trim() || "قطعة من غير اسم"}: ${text}`, section: "products", item });
    if (!name.trim()) add("اكتب اسم القطعة");
    if (!SLUG.test(slug)) add("اسم الصفحة في اللينك لازم يكون حروف إنجليزي صغيرة وأرقام وشرطة، زي cat-hoop");
    else if (slugs.indexOf(slug) !== slugs.lastIndexOf(slug)) add(`اسم الصفحة ${slug} مستخدم لقطعة تانية`);
    if (!catalog.categories.some((c) => c.id === category)) add("اختار القسم");
    if (price.mode !== "hidden" && !(price.amount > 0)) add("اكتب السعر، أو اختار إخفاء السعر");
    if (visible && images.length === 0) add("مش هتظهر من غير صورة. ضيف صورة أو اخفيها");
  }

  if (!catalog.products.some((p) => p.visible && p.images.length > 0)) problems.push({ text: "لازم يفضل منتج واحد ظاهر على الأقل", section: "products" });

  for (const { name } of catalog.categories) if (!name.trim()) problems.push({ text: "في قسم من غير اسم", section: "categories" });
  for (const { text, published } of reviews.reviews) {
    if (published && !text.trim()) problems.push({ text: "في رسالة منشورة من غير نص", section: "reviews" });
  }
  for (const [item, { name, designs }] of ideas.groups.entries()) {
    if (!name.trim()) problems.push({ text: "في مجموعة أفكار من غير اسم", section: "ideas", item });
    if (designs.some((d) => !d.name.trim())) problems.push({ text: `${name}: في فكرة من غير اسم`, section: "ideas", item });
  }
  const groupNames = ideas.groups.map((g) => g.name.trim());
  if (new Set(groupNames).size < groupNames.length) problems.push({ text: "في مجموعتين أفكار بنفس الاسم", section: "ideas" });

  const { contact } = site;
  const setting = (text: string) => problems.push({ text, section: "settings" });
  if (contact.whatsapp && !isValidPhone(contact.whatsapp)) setting("رقم واتساب ناقص أو فيه غلطة");
  if (!contact.tiktokHandle.trim()) setting("اكتب اسم الحساب على تيك توك");
  const links = [
    { label: "لينك تيك توك", url: contact.tiktokUrl, required: true },
    { label: "لينك إنستجرام", url: contact.instagramUrl },
    { label: "لينك فيسبوك", url: contact.facebookUrl },
    { label: "لينك استلام الطلبات", url: site.webhookUrl },
  ];
  for (const { label, url, required } of links) if ((url || required) && !isHttps(url)) setting(`${label} لازم يبدأ بـ https://`);
  if (!site.home.heroTitle.trim()) setting("اكتب عنوان الصفحة الرئيسية");
  if (site.navigation.some((item) => !item.label.trim())) setting("في اسم فاضي في القائمة");
  return problems;
}

/** New photos whose files this browser lost. Publishing them would stop the site's build. */
export function findLostPhotos(base: Content, content: Content, files: NewFiles): Problem[] {
  const problems: Problem[] = [];
  for (const [item, { name, images }] of content.catalog.products.entries()) {
    const isLost = images.some(({ id }) => !base.sizes[id] && !content.sizes[id]?.widths.every((width) => files[photoPath(id, width)]));
    if (isLost) problems.push({ text: `${name}: في صورة ضاعت من المتصفح. امسحها وارفعها تاني`, section: "products", item });
  }
  const published = new Set(base.ideas.groups.flatMap((g) => g.designs.map((d) => d.image)));
  for (const [item, { name, designs }] of content.ideas.groups.entries()) {
    const isLost = designs.some(({ image }) => !published.has(image) && !files[`/images/custom/${image}`]);
    if (isLost) problems.push({ text: `${name}: في صورة ضاعت من المتصفح. ارفعها تاني`, section: "ideas", item });
  }
  const { logo, logoSmall } = content.site;
  if (logo !== base.site.logo && !(files[logo] && files[logoSmall])) problems.push({ text: "صورة اللوجو ضاعت من المتصفح. ارفعها تاني", section: "settings" });
  return problems;
}

/** Small repairs nobody needs to be asked about. */
export function tidy(content: Content): Content {
  const { site, catalog, ideas } = content;
  const whatsapp = site.contact.whatsapp.trim();
  return {
    ...content,
    site: { ...site, contact: { ...site.contact, whatsapp: whatsapp && internationalPhone(whatsapp) } },
    catalog: { ...catalog, products: catalog.products.map((p) => ({ ...p, images: p.images.map((image) => ({ ...image, alt: image.alt.trim() || p.name })) })) },
    ideas: { groups: ideas.groups.map((g) => ({ ...g, designs: g.designs.map((d) => ({ ...d, alt: d.alt.trim() || d.name })) })) },
  };
}
