"use client";

import { newId } from "@/lib/admin/content";
import type { Category } from "@/lib/types";
import { TextField } from "../fields";
import { AddButton, Choice, DeleteButton, MoveButtons, Status, card, moveItem, nameOr } from "./parts";
import { useStore } from "./store";

const plainCover = (image: string): Category["cover"] => ({ image, focus: "50% 50%", zoom: 1 });

export function Categories() {
  const { base, content, edit } = useStore();
  const { categories, products } = content.catalog;

  return (
    <div className="space-y-4">
      <p className="text-cocoa">القسم بيظهر في الموقع أول ما يبقى فيه منتج ظاهر.</p>
      <ul className="space-y-3">
        {categories.map((category, i) => {
          const inside = products.filter((p) => p.category === category.id);
          const change = (fn: (category: Category) => void) => edit(({ catalog }) => fn(catalog.categories[i]!));
          const photos = inside.flatMap((p) => p.images.map((image, n) => ({ value: image.id, label: p.images.length > 1 ? `${p.name}، صورة ${n + 1}` : p.name })));
          // The present cover may belong to a piece of another section.
          const { image } = category.cover;
          if (image && !photos.some((p) => p.value === image)) photos.unshift({ value: image, label: "الصورة الحالية" });
          return (
            <li key={category.id} className={`${card} space-y-4`}>
              <div className="flex items-center justify-between">
                <p className="flex flex-wrap items-center gap-2 text-sm text-cocoa"><Status item={category} published={base.catalog.categories.find((c) => c.id === category.id)} isHidden={!inside.some((p) => p.visible && p.images.length > 0)} />{inside.length ? `فيه ${inside.length} من المنتجات` : "فاضي"}</p>
                <span className="flex">
                  <MoveButtons name={nameOr(category.name)} index={i} count={categories.length} onMove={(by) => edit(({ catalog }) => moveItem(catalog.categories, i, by))} />
                  {inside.length === 0 && <DeleteButton name={nameOr(category.name)} onDelete={() => edit(({ catalog }) => void catalog.categories.splice(i, 1))} />}
                </span>
              </div>
              <TextField id={`${category.id}-name`} label="اسم القسم" value={category.name} maxLength={40} required onChange={(name) => change((c) => void (c.name = name))} />
              <TextField id={`${category.id}-blurb`} label="جملة تحت الاسم" value={category.blurb} maxLength={80} onChange={(blurb) => change((c) => void (c.blurb = blurb))} />
              <Choice label="صورة الغلاف في الرئيسية" value={image} options={[{ value: "", label: "أول صورة في القسم" }, ...photos]} onChange={(next) => change((c) => void (c.cover = plainCover(next)))} />
            </li>
          );
        })}
      </ul>
      <AddButton onClick={() => edit(({ catalog }) => void catalog.categories.push({ id: newId("section"), name: "", blurb: "", cover: plainCover("") }))}>قسم جديد</AddButton>
    </div>
  );
}
