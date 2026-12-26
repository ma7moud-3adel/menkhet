"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import type { Section } from "@/lib/admin/validate";
import { CloseIcon } from "../icons";

type Step = {
  /** Every element with this data-tour value is ringed, as one area. */
  target: string;
  /** The screen to open first, and whether to open its first item. */
  section?: Section;
  opensFirst?: boolean;
  title: string;
  text: string;
};

export const TOUR: Step[] = [
  { target: "account", title: "أهلاً بيك في لوحة منخت", text: "من هنا بتغيّر كل حاجة في الموقع من غير كود. مفتاح GitHub (التوكن) هو اللي بيسمح لك تنشر، وبيتحفظ على المتصفح ده بس. لو على جهاز مش بتاعك، دوس «تسجيل الخروج» وهو يتمسح." },
  { target: "products", section: "products", title: "المنتجات", text: "«منتج جديد» بيضيف قطعة. الزرار الصغير بيظهرها أو يخفيها، والأسهم بترتبها في المعرض، و«عدّل» بيفتح الاسم والحكاية والسعر: ثابت، أو يبدأ من، أو مخفي." },
  { target: "photos", section: "products", opensFirst: true, title: "الصور", text: "ارفع الصور من موبايلك زي ما هي. بنصغّرها ونحوّلها لـ WebP لوحدنا عشان الموقع يفضل سريع. أول صورة هي الغلاف، وتقدر تختار غيرها." },
  { target: "ideas", section: "ideas", title: "تقدر تطلب إيه", text: "دي أفكار لسه ما اتعملتش، وكل مجموعة بتبقى سلايدر. ضيف فكرة بصورة واسم، أو اخفيها. القطع اللي اتعملت بجد مكانها المنتجات." },
  { target: "reviews", section: "reviews", title: "رسائل العملاء", text: "انقل كلام العميل زي ما كتبه، وشغّل «منشورة» بعد ما يوافق. لحد ساعتها الرسالة بتفضل على جهازك ومش بتترفع." },
  { target: "settings", section: "settings", title: "إعدادات الموقع", text: "أهم حاجة رقم الواتساب، عليه بتوصل الطلبات. وتحته لينك تيك توك، وبعدهم «القطعة المميزة» اللي بتظهر في أول الصفحة الرئيسية." },
  { target: "publish", title: "معاينة محلية ولا حفظ ونشر؟", text: "«معاينة محلية» بتوريك الموقع بتعديلاتك على جهازك بس، ومحدش غيرك بيشوفها. «حفظ ونشر» بيبعت كل التعديلات مرة واحدة، والموقع بيتحدّث لوحده خلال دقيقتين تلاتة." },
];
/** The same first step before login, where the key goes in. */
const WELCOME: Step = { target: "token", title: "أهلاً بيك في لوحة منخت", text: "من هنا بتغيّر كل حاجة في الموقع من غير كود. أول خطوة مفتاح GitHub (التوكن): الصقه هنا، ولو لسه ما عملتوش هتلاقي الخطوات تحته. باقي الجولة هيكمل لوحده أول ما تدخل." };

const GAP = 16;

/** Finds the ringed area, brings it into view and puts the card where it does not cover it. */
function place(target: string, ring: HTMLElement, card: HTMLElement, isNew: boolean) {
  const elements = [...document.querySelectorAll<HTMLElement>(`[data-tour="${target}"]`)];
  const view = { width: document.documentElement.clientWidth, height: window.innerHeight };
  const area = () => {
    const boxes = elements.map((element) => element.getBoundingClientRect());
    return { top: Math.min(...boxes.map((b) => b.top)), bottom: Math.max(...boxes.map((b) => b.bottom)), left: Math.min(...boxes.map((b) => b.left)), right: Math.max(...boxes.map((b) => b.right)) };
  };
  ring.hidden = false;
  if (elements.length === 0) {
    Object.assign(ring.style, { top: "50%", left: "50%", width: "0px", height: "0px" });
    Object.assign(card.style, { top: `${(view.height - card.offsetHeight) / 2}px`, left: `${(view.width - card.offsetWidth) / 2}px` });
    return;
  }
  // The section tabs stay at the top of the screen, so the area starts under them.
  const nav = document.querySelector<HTMLElement>("[data-tour-nav]")?.offsetHeight ?? 0;
  if (isNew) window.scrollTo({ top: window.scrollY + area().top - nav - 2 * GAP, behavior: "instant" });

  const box = area();
  const top = Math.max(box.top - 8, 8);
  const roomBelow = view.height - box.bottom - GAP;
  const isAbove = roomBelow < card.offsetHeight + GAP && box.top > card.offsetHeight + 2 * GAP;
  // A long area is ringed only as far as the card leaves room.
  const bottom = isAbove ? Math.min(box.bottom + 8, view.height - 8) : Math.min(box.bottom + 8, view.height - card.offsetHeight - 2 * GAP);
  const left = Math.max(box.left - 8, 8);
  const right = Math.min(box.right + 8, view.width - 8);
  Object.assign(ring.style, { top: `${top}px`, left: `${left}px`, width: `${right - left}px`, height: `${Math.max(bottom - top, 48)}px` });
  Object.assign(card.style, {
    top: `${isAbove ? box.top - card.offsetHeight - GAP - 4 : bottom + GAP}px`,
    left: `${Math.min(Math.max(right - card.offsetWidth, GAP), view.width - card.offsetWidth - GAP)}px`,
  });
}

type Props = { step: number; isLogin: boolean; onStep: (step: number) => void; onEnd: () => void };

/** A native modal dialog, so the page behind is out of reach and Escape ends the tour. */
export function Tour({ step, isLogin, onStep, onEnd }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const { target, title, text } = isLogin ? WELCOME : TOUR[step]!;
  const isLast = step === TOUR.length - 1;

  // Closing it before it leaves the page gives the focus back to where the tour was started.
  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    next.current?.focus();
    return () => element?.close();
  }, []);

  useEffect(() => {
    const update = (isNew: boolean) => ring.current && card.current && place(target, ring.current, card.current, isNew);
    update(true);
    // «السابق» is gone on the first step, and takes the focus with it.
    if (!dialog.current?.contains(document.activeElement)) next.current?.focus();
    // Photos and fonts that arrive late move things.
    const observer = new ResizeObserver(() => update(false));
    observer.observe(document.body);
    const onMove = () => update(false);
    window.addEventListener("resize", onMove);
    window.addEventListener("scroll", onMove, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", onMove);
      window.removeEventListener("scroll", onMove);
    };
  }, [target]);

  return (
    <dialog ref={dialog} className="tour" aria-labelledby="tour-title" onCancel={(event) => { event.preventDefault(); onEnd(); }}>
      <div ref={ring} hidden aria-hidden="true" className="tour-ring" />
      <div ref={card} className="absolute w-[min(25rem,calc(100vw-2rem))] rounded-3xl bg-paper p-5 shadow-soft sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-bark">{step + 1} من {TOUR.length}</p>
          <span aria-hidden="true" className="flex flex-1 gap-1.5">
            {TOUR.map((_, i) => <span key={i} className={`h-1 flex-1 rounded-full transition-colors ${i <= step ? "bg-honey" : "bg-flax"}`} />)}
          </span>
          <button type="button" className="-me-2 grid size-11 place-items-center rounded-xl text-bark hover:bg-linen" aria-label="اقفل الجولة" onClick={onEnd}><CloseIcon /></button>
        </div>
        <div aria-live="polite">
          <h2 id="tour-title" className="mt-1 text-2xl">{title}</h2>
          <p className="mt-1 leading-relaxed text-cocoa">{text}</p>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button ref={next} type="button" className="btn btn-honey min-h-12 flex-1 px-5" onClick={() => (isLast ? onEnd() : onStep(step + 1))}>{isLast ? "إنهاء الجولة" : "التالي"}</button>
          {step > 0 && <button type="button" className="btn btn-paper min-h-12 px-5" onClick={() => onStep(step - 1)}>السابق</button>}
          {!isLast && <button type="button" className="link min-h-12 px-2 text-sm" onClick={onEnd}>إنهاء الجولة</button>}
        </div>
      </div>
    </dialog>
  );
}
