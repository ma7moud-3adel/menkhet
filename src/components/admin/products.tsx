"use client";

import { useRef, useState } from "react";
import { newId } from "@/lib/admin/content";
import { productPhoto } from "@/lib/admin/photos";
import { SLUG } from "@/lib/admin/validate";
import { phoneDigits, priceLabel } from "@/lib/format";
import type { Price, Product } from "@/lib/types";
import { TextArea, TextField } from "../fields";
import { AddButton, Choice, DeleteButton, MoveButtons, PhotoInput, Status, Switch, Thumb, card, heaviest, moveItem, nameOr, useSmallPhoto } from "./parts";
import { useStore } from "./store";

type Props = { opened: number | null; onOpen: (index: number | null) => void };

export function Products({ opened, onOpen }: Props) {
  const { base, content, edit } = useStore();
  const small = useSmallPhoto();
  const { products, categories } = content.catalog;
  if (opened !== null && products[opened]) return <ProductEditor index={opened} product={products[opened]} onClose={() => onOpen(null)} />;

  function add() {
    edit(({ catalog }) => {
      catalog.products.unshift({
        slug: newId("piece"),
        name: "",
        category: catalog.categories[0]?.id ?? "",
        occasions: [],
        summary: "",
        story: "",
        price: { mode: "from", amount: 0 },
        images: [],
        visible: true,
      });
    });
    onOpen(0);
  }

  return (
    <div className="space-y-4">
      <div data-tour="products" className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="text-cocoa">الترتيب هنا هو نفس ترتيب المعرض.</p>
        <AddButton onClick={add}>منتج جديد</AddButton>
      </div>
      <ul className="space-y-3">
        {products.map((product, i) => (
          <li key={i} data-tour={i === 0 ? "products" : undefined} className={`${card} flex flex-wrap items-center gap-x-4 gap-y-3`}>
            <Thumb path={small(product.images[0]?.id)} className={`h-24 w-20 rounded-xl ${product.visible ? "" : "opacity-55 grayscale-[0.4]"}`} />
            <div className="min-w-0 flex-1 basis-40">
              <p className="text-lg leading-snug font-semibold">{nameOr(product.name)}</p>
              <p className="mt-0.5 mb-1.5 text-sm text-cocoa">{categories.find((c) => c.id === product.category)?.name}، {priceLabel(product.price)}</p>
              <Status item={product} published={base.catalog.products.find((p) => p.slug === product.slug)} isHidden={!product.visible || product.images.length === 0} />
            </div>
            <div className="flex w-full items-center justify-between gap-2 sm:w-auto">
              <Switch hideLabel label={`إظهار ${nameOr(product.name)}`} checked={product.visible} onChange={(visible) => edit(({ catalog }) => void (catalog.products[i]!.visible = visible))} />
              <MoveButtons name={nameOr(product.name)} index={i} count={products.length} onMove={(by) => edit(({ catalog }) => moveItem(catalog.products, i, by))} />
              <button type="button" className="btn btn-paper min-h-11 px-5" aria-label={`عدّل ${nameOr(product.name)}`} onClick={() => onOpen(i)}>عدّل</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

const PRICE_MODES = [
  { mode: "fixed", label: "سعر ثابت" },
  { mode: "from", label: "يبدأ من" },
  { mode: "hidden", label: "إخفاء السعر" },
] as const;

/** Takes effect when the owner leaves the field, so half-typed names never reach links or photo names. */
function SlugField({ slug, onChange }: { slug: string; onChange: (slug: string) => void }) {
  const [text, setText] = useState(slug);
  function leave() {
    const next = text.trim().toLowerCase();
    if (next && next !== slug) onChange(next);
    else setText(slug);
  }
  return (
    <div onBlur={leave}>
      <TextField id="product-slug" label="اسم الصفحة في اللينك" dir="ltr" value={text} maxLength={60} hint="بالإنجليزي، زي cat-hoop. بعد النشر مش هيتغير." onChange={setText} />
    </div>
  );
}

/** Whole pounds. The text stays as typed until the owner leaves the field, so 850.50 never turns into 85050. */
function PriceField({ amount, onChange }: { amount: number; onChange: (amount: number) => void }) {
  const [text, setText] = useState(amount ? String(amount) : "");
  const read = (typed: string) => Number(phoneDigits(typed.split(/[.٫]/)[0] ?? ""));
  return (
    <div onBlur={() => setText(amount ? String(amount) : "")}>
      <TextField id="product-amount" label="السعر بالجنيه" inputMode="numeric" maxLength={10} value={text} onChange={(typed) => { setText(typed); onChange(read(typed)); }} />
    </div>
  );
}

function ProductEditor({ index, product, onClose }: { index: number; product: Product; onClose: () => void }) {
  const { base, content, edit, addFiles } = useStore();
  const small = useSmallPhoto();
  const { categories, occasions, products } = content.catalog;
  const change = (fn: (product: Product) => void) => edit(({ catalog }) => fn(catalog.products[index]!));
  // Links to a published piece are already out there, so its address stays the same.
  const isPublished = base.catalog.products.some((p) => p.slug === product.slug) && products.filter((p) => p.slug === product.slug).length === 1;

  function setMode(mode: Price["mode"]) {
    change((p) => void (p.price = mode === "hidden" ? { mode, amount: null } : { mode, amount: p.price.amount ?? 0 }));
  }

  /** Follows a rename, so a photo that is still being made smaller finds its piece. */
  const slugNow = useRef(product.slug);

  async function addPhoto(file: File) {
    const id = newId(SLUG.test(product.slug) ? product.slug : "piece");
    const { size, files } = await productPhoto(file, id);
    await addFiles(files);
    edit(({ sizes, catalog }) => {
      // The list may have been reordered while the photo was being made smaller.
      const here = catalog.products[index];
      const piece = here?.slug === slugNow.current ? here : catalog.products.find((p) => p.slug === slugNow.current);
      if (!piece) return;
      sizes[id] = size;
      piece.images.push({ id, alt: "" });
    });
    return heaviest(files);
  }

  /** The featured piece and the reviews name a piece by its slug, so they follow it. */
  function changeSlug(slug: string) {
    const old = product.slug;
    slugNow.current = slug;
    const isShared = products.some((p, i) => i !== index && (p.slug === old || p.slug === slug));
    edit(({ catalog, site, reviews }) => {
      catalog.products[index]!.slug = slug;
      if (isShared) return;
      if (site.home.highlight === old) site.home.highlight = slug;
      for (const review of reviews.reviews) if (review.product === old) review.product = slug;
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <button type="button" className="link min-h-11" onClick={onClose}>رجوع للمنتجات</button>
        <DeleteButton
          name={nameOr(product.name)}
          onDelete={() => {
            edit(({ catalog }) => void catalog.products.splice(index, 1));
            onClose();
          }}
        />
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <h1 className="text-4xl">{product.name.trim() || "منتج جديد"}</h1>
        <Status item={product} published={base.catalog.products.find((p) => p.slug === product.slug)} isHidden={!product.visible || product.images.length === 0} />
      </div>

      <section className={card} aria-label="الظهور">
        <Switch label="ظاهر في الموقع" checked={product.visible} onChange={(visible) => change((p) => void (p.visible = visible))} />
      </section>

      <section data-tour="photos" className={`${card} space-y-4`} aria-label="الصور">
        <PhotoInput label="ضيف صور" multiple onPhoto={addPhoto} />
        {product.images.length > 0 && (
          <ul aria-label="صور المنتج" className="space-y-3">
            {product.images.map((image, i) => (
              <li key={image.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-canvas p-3">
                <Thumb path={small(image.id)} className="h-32 w-24 rounded-xl" />
                <div className="min-w-0 flex-1 basis-44">
                  <TextField id={`alt-${image.id}`} label={i === 0 ? "وصف صورة الغلاف" : `وصف صورة ${i + 1}`} value={image.alt} maxLength={200} onChange={(alt) => change((p) => void (p.images[i]!.alt = alt))} />
                </div>
                <div className="flex w-full items-center justify-between">
                  {i === 0 ? (
                    <span className="rounded-full bg-honey-light px-3 py-0.5 text-sm font-semibold">الغلاف</span>
                  ) : (
                    <button type="button" className="link min-h-11" aria-label={`خلي صورة ${i + 1} الغلاف`} onClick={() => change((p) => p.images.unshift(...p.images.splice(i, 1)))}>خليها الغلاف</button>
                  )}
                  <span className="flex">
                    <MoveButtons name={`صورة ${i + 1}`} index={i} count={product.images.length} onMove={(by) => change((p) => moveItem(p.images, i, by))} />
                    <DeleteButton name={`صورة ${i + 1}`} onDelete={() => change((p) => void p.images.splice(i, 1))} />
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
        
        <p className="text-sm text-cocoa">الصور بتتصغّر لوحدها قبل الرفع. ارفع صور شغل حقيقي بس، ولو فيها اسم عميل أو وشه خد إذنه الأول.</p>
      </section>

      <section className={`${card} space-y-4`} aria-label="البيانات">
        <TextField id="product-name" label="اسم القطعة" value={product.name} maxLength={80} required onChange={(name) => change((p) => void (p.name = name))} />
        <Choice label="القسم" value={product.category} options={categories.map((c) => ({ value: c.id, label: nameOr(c.name) }))} onChange={(category) => change((p) => void (p.category = category))} />
        {!isPublished && (
          <SlugField key={product.slug} slug={product.slug} onChange={changeSlug} />
        )}
        <TextField id="product-summary" label="وصف في سطر" value={product.summary} maxLength={160} hint="بيظهر في جوجل ولما حد يبعت اللينك." onChange={(summary) => change((p) => void (p.summary = summary))} />
        <TextArea id="product-story" label="الحكاية" rows={3} value={product.story} onChange={(story) => change((p) => void (p.story = story))} />
      </section>

      <fieldset className={`${card} space-y-3`}>
        <legend className="float-start mb-2 w-full font-semibold">السعر</legend>
        <div className="clear-both flex flex-wrap gap-x-6">
          {PRICE_MODES.map(({ mode, label }) => (
            <label key={mode} className="inline-flex min-h-11 cursor-pointer items-center gap-2.5">
              <input type="radio" name="price-mode" className="size-5 accent-bark" checked={product.price.mode === mode} onChange={() => setMode(mode)} />
              {label}
            </label>
          ))}
        </div>
        {product.price.mode !== "hidden" && (
          <PriceField amount={product.price.amount} onChange={(amount) => change((p) => void (p.price.mode !== "hidden" && (p.price.amount = amount)))} />
        )}
      </fieldset>

      <fieldset className={card}>
        <legend className="float-start mb-2 w-full font-semibold">تنفع لأنهي مناسبات؟</legend>
        <div className="clear-both grid grid-cols-2 gap-x-4 sm:grid-cols-3">
          {occasions.map(({ id, name }) => (
            <label key={id} className="inline-flex min-h-11 cursor-pointer items-center gap-2.5">
              <input
                type="checkbox"
                className="size-5 accent-bark"
                checked={product.occasions.includes(id)}
                onChange={(event) => change((p) => void (p.occasions = event.target.checked ? [...p.occasions, id] : p.occasions.filter((o) => o !== id)))}
              />
              {name}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
