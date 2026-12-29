"use client";

import { NEW_YEAR_DURATION_DAYS, NEW_YEAR_THEME_ENABLED, newYearDates, newYearDaysLeft } from "@/config/seasonal";
import { Switch, card } from "./parts";
import { useStore } from "./store";

const dayName = new Intl.DateTimeFormat("ar-EG-u-nu-latn", { weekday: "long", day: "numeric", month: "long" });
const inDays = (n: number) => (n === 1 ? "يوم واحد" : n === 2 ? "يومين" : n <= 10 ? `${n} أيام` : `${n} يوم`);
/** Today where the owner is, as 2027-12-25. */
const today = () => new Date().toLocaleDateString("en-CA");

/** Turns the New Year look of the home page on and off. Turning it on starts its two weeks from today. */
export function NewYear() {
  const { base, content, edit } = useStore();
  const start = content.site.newYearStart ?? "";
  const published = base.site.newYearStart ?? "";
  const left = start ? Math.min(newYearDaysLeft(start), NEW_YEAR_DURATION_DAYS) : 0;
  const isOn = left > 0;
  const isLive = published !== "" && newYearDaysLeft(published) > 0;

  let status = "مقفولة. الزوار شايفين الموقع بشكله العادي.";
  if (isOn) {
    const end = dayName.format(newYearDates(start).end);
    status = start === published ? `شغالة. فاضل ${inDays(left)}، وهتقف لوحدها ${end}.` : `هتظهر للزوار بعد ما تنشر، وهتقف لوحدها ${end}.`;
  } else if (isLive) status = "لسه ظاهرة للزوار، وهتقف بعد ما تنشر.";
  else if (start) status = "الأسبوعين خلصوا ووقفت لوحدها. تقدر تشغلها تاني.";

  return (
    <section className={`${card} space-y-3`} aria-labelledby="new-year">
      <h2 id="new-year" className="text-2xl">أجواء راس السنة</h2>
      <p className="text-cocoa">تلج خفيف وراجل تلج صوف بيلعب ويسلّم على الزوار، في أول الصفحة الرئيسية بس.</p>
      {NEW_YEAR_THEME_ENABLED ? (
        <p role="status" className="font-semibold">شغالة من كود الموقع، فالمفتاح هنا واقف لحد ما تتقفل من هناك.</p>
      ) : (
        <>
          <Switch label="شغّل أجواء راس السنة" checked={isOn} onChange={(on) => edit((c) => void (c.site.newYearStart = on ? today() : ""))} />
          {isOn && (
            // One stitch for each day, the ones still to go in honey.
            <div aria-hidden="true" className="flex max-w-md gap-1.5">
              {Array.from({ length: NEW_YEAR_DURATION_DAYS }, (_, day) => <span key={day} className={`h-1.5 flex-1 rounded-full ${day < NEW_YEAR_DURATION_DAYS - left ? "bg-flax" : "bg-honey"}`} />)}
            </div>
          )}
          <p role="status" className="text-sm">{status}</p>
        </>
      )}
    </section>
  );
}
