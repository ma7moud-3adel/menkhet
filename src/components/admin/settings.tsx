"use client";

import { newId } from "@/lib/admin/content";
import { squarePhotos } from "@/lib/admin/photos";
import type { Site } from "@/lib/types";
import { TextArea, TextField } from "../fields";
import { NewYear } from "./new-year";
import { Choice, PhotoInput, Switch, Thumb, card, heaviest } from "./parts";
import { useStore } from "./store";

const PAGES: Record<string, string> = { "/": "الرئيسية", "/gallery": "المعرض", "/custom": "الأفكار والطلب", "/reviews": "رسائل العملاء", "/about": "عن منخت" };

export function Settings() {
  const { base, content, edit, addFiles } = useStore();
  const { site, catalog } = content;
  const change = (fn: (site: Site) => void) => edit((c) => fn(c.site));
  const pieces = catalog.products.filter((p) => p.visible && p.images.length > 0);

  async function setLogo(file: File) {
    const name = `/images/brand/${newId("logo")}`;
    const files = await squarePhotos(file, { [`${name}.webp`]: 512, [`${name}-small.webp`]: 160 });
    await addFiles(files);
    change((s) => {
      s.logo = `${name}.webp`;
      s.logoSmall = `${name}-small.webp`;
    });
    return heaviest(files);
  }

  return (
    <div className="space-y-5">
      <section className={`${card} space-y-4`} aria-labelledby="orders">
        <h2 id="orders" className="text-2xl">الطلبات والتواصل</h2>
        <div data-tour="settings" className="space-y-4">
        <TextField id="whatsapp" label="رقم واتساب" type="tel" dir="ltr" value={site.contact.whatsapp} maxLength={20} hint="الطلبات بتروح على الرقم ده. اكتبه عادي، زي 01012345678." onChange={(value) => change((s) => void (s.contact.whatsapp = value))} />
        <TextField id="tiktok-handle" label="اسم الحساب على تيك توك" dir="ltr" value={site.contact.tiktokHandle} maxLength={40} onChange={(value) => change((s) => void (s.contact.tiktokHandle = value))} />
        <TextField id="tiktok-url" label="لينك تيك توك" type="url" dir="ltr" value={site.contact.tiktokUrl} maxLength={200} onChange={(value) => change((s) => void (s.contact.tiktokUrl = value.trim()))} />
        </div>
        <TextField id="instagram-url" label="لينك إنستجرام (اختياري)" type="url" dir="ltr" value={site.contact.instagramUrl} maxLength={200} onChange={(value) => change((s) => void (s.contact.instagramUrl = value.trim()))} />
        <TextField id="facebook-url" label="لينك فيسبوك (اختياري)" type="url" dir="ltr" value={site.contact.facebookUrl} maxLength={200} onChange={(value) => change((s) => void (s.contact.facebookUrl = value.trim()))} />
        <TextField id="webhook" label="لينك استلام الطلبات، Webhook (اختياري)" type="url" dir="ltr" value={site.webhookUrl} maxLength={300} hint="بيستلم نسخة من كل طلب. اللينك بيبقى ظاهر في كود الموقع، فما تحطش فيه باسورد." onChange={(value) => change((s) => void (s.webhookUrl = value.trim()))} />
        <Switch label="الأسعار نهائية، اعرضها في جوجل" checked={!site.demoPrices} onChange={(isFinal) => change((s) => void (s.demoPrices = !isFinal))} />
      </section>

      <NewYear />

      <section className={`${card} space-y-4`} aria-labelledby="home">
        <h2 id="home" className="text-2xl">الصفحة الرئيسية</h2>
        <Choice label="القطعة المميزة" value={pieces.some((p) => p.slug === site.home.highlight) ? site.home.highlight : ""} options={[{ value: "", label: "من غير قطعة مميزة" }, ...pieces.map((p) => ({ value: p.slug, label: p.name }))]} onChange={(value) => change((s) => void (s.home.highlight = value))} />
        <TextArea id="hero-title" label="العنوان الكبير" rows={2} maxLength={80} value={site.home.heroTitle} onChange={(value) => change((s) => void (s.home.heroTitle = value))} />
        <TextArea id="hero-text" label="الجملة اللي تحته" rows={2} maxLength={200} value={site.home.heroText} onChange={(value) => change((s) => void (s.home.heroText = value))} />
      </section>

      <section className={`${card} space-y-4`} aria-labelledby="frame">
        <h2 id="frame" className="text-2xl">اللوجو والقائمة والفوتر</h2>
        <div className="flex flex-wrap items-center gap-4">
          <Thumb path={site.logo} className="size-20 rounded-full" />
          <PhotoInput label="غيّر اللوجو" onPhoto={setLogo} />
          {site.logo !== base.site.logo && <p role="status">اللوجو الجديد جاهز، وهيظهر بعد النشر.</p>}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {site.navigation.map((item, i) => (
            <TextField key={item.href} id={`nav-${i}`} label={`اسم صفحة ${PAGES[item.href] ?? item.href} في القائمة`} value={item.label} maxLength={24} onChange={(value) => change((s) => void (s.navigation[i]!.label = value))} />
          ))}
        </div>
        <TextArea id="footer-text" label="جملة الفوتر" rows={2} maxLength={200} value={site.footerText} onChange={(value) => change((s) => void (s.footerText = value))} />
      </section>

      <section className={`${card} space-y-4`} aria-labelledby="search">
        <h2 id="search" className="text-2xl">شكل الموقع في جوجل</h2>
        <TextField id="site-title" label="العنوان" value={site.title} maxLength={70} onChange={(value) => change((s) => void (s.title = value))} />
        <TextArea id="site-description" label="الوصف" rows={3} maxLength={170} value={site.description} onChange={(value) => change((s) => void (s.description = value))} />
      </section>
    </div>
  );
}
