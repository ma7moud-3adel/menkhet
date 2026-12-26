"use client";

import { isPending, newId } from "@/lib/admin/content";
import type { Review } from "@/lib/types";
import { TextArea, TextField } from "../fields";
import { AddButton, Choice, DeleteButton, MoveButtons, Status, Switch, card, moveItem } from "./parts";
import { useStore } from "./store";

export function Reviews() {
  const { base, content, edit } = useStore();
  const { reviews } = content.reviews;
  const pieces = [{ value: "", label: "من غير قطعة" }, ...content.catalog.products.map((p) => ({ value: p.slug, label: p.name }))];

  return (
    <div className="space-y-4">
      <div data-tour="reviews" className="space-y-4">
      <p className="text-cocoa">انقل الرسالة زي ما العميل كتبها، وانشرها بعد ما يوافق. اللي مش منشورة بتفضل على الجهاز ده بس، ومش بتترفع على الإنترنت.</p>
      <AddButton onClick={() => edit((c) => void c.reviews.reviews.unshift({ id: newId("review"), product: "", text: "", author: "", published: false }))}>رسالة جديدة</AddButton>
      </div>
      <ul className="space-y-3">
        {reviews.map((review, i) => {
          const change = (fn: (review: Review) => void) => edit((c) => fn(c.reviews.reviews[i]!));
          const name = review.author.trim() ? `رسالة ${review.author.trim()}` : `رسالة ${i + 1}`;
          return (
            <li key={review.id} data-tour={i === 0 ? "reviews" : undefined} className={`${card} space-y-4`}>
              <div className="flex items-center justify-between">
                <span className="flex flex-wrap items-center gap-x-4">
                  <Switch label="منشورة" checked={review.published} onChange={(published) => change((r) => void (r.published = published))} />
                  <Status item={review} published={base.reviews.reviews.find((r) => r.id === review.id)} isHidden={!review.published} />
                </span>
                <span className="flex">
                  <MoveButtons name={name} index={i} count={reviews.length} onMove={(by) => edit((c) => moveItem(c.reviews.reviews, i, by))} />
                  <DeleteButton name={name} onDelete={() => edit((c) => void c.reviews.reviews.splice(i, 1))} />
                </span>
              </div>
              {isPending(review) && <p className="text-sm text-bark">محفوظة على الجهاز ده بس لحد ما تنشرها.</p>}
              <TextArea id={`${review.id}-text`} label="نص الرسالة" rows={3} value={review.text} onChange={(text) => change((r) => void (r.text = text))} />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField id={`${review.id}-author`} label="اسم العميل (لو موافق يظهر)" value={review.author} maxLength={60} onChange={(author) => change((r) => void (r.author = author))} />
                <Choice label="عن أنهي قطعة؟" value={review.product} options={pieces} onChange={(product) => change((r) => void (r.product = product))} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
