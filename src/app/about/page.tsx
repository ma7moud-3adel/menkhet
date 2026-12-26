import type { Metadata } from "next";
import Link from "next/link";
import { Hem } from "@/components/hem";
import { TikTokIcon, WhatsAppIcon } from "@/components/icons";
import { PageTitle } from "@/components/page-title";
import { Photo } from "@/components/photo";
import { STEP_ART } from "@/components/step-art";
import { site } from "@/lib/data";
import { whatsappUrl } from "@/lib/order";
import { pageMetadata } from "@/lib/seo";
import { asset } from "@/lib/urls";

export const metadata: Metadata = pageMetadata({
  title: "عن منخت | حكاية الاسم وإزاي بنشتغل",
  description: "منخت يعني الكتان في مصر القديمة. اعرف حكاية الاسم، وإزاي القطعة بتتطرز بالإيد وتتصور لك وتوافق عليها قبل الشحن.",
  path: "/about",
});

const STEPS = [
  { number: "١", title: "تختار فكرتك أو تبعتلنا صورتك", text: "نرد عليك بالشكل والسعر والوقت قبل ما نبدأ." },
  { number: "٢", title: "نطرزها يدوياً غرزة بغرزة ونصورها لك", text: "عاوز تعدّل حاجة؟ ده وقتها." },
  { number: "٣", title: "توافق عليها ونشحنها لحد بابك", text: "ما بتتحركش من عندنا غير بعد موافقتك." },
];

export default function AboutPage() {
  return (
    <>
      <PageTitle title="عن منخت" intro="تطريز يدوي مصري، واسمه جاي من القماش اللي بدأ منه كل حاجة." />

      <section className="shell grid items-center gap-10 pt-6 lg:grid-cols-[1fr_1.15fr] lg:gap-20 lg:pt-10" aria-labelledby="origin">
        <div className="relative">
          <Photo id="lotus-hoop-2" alt="لوحة اللوتس من منخت واقفة جنب مركب خشب وتمثال كاتب مصري" sizes="(min-width: 64rem) 32rem, 92vw" className="aspect-4/5 w-full rounded-[2rem] object-cover" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset(site.logo)} alt="شعار منخت: عين حورس وحرف M متطرزين جوه طارة خشب" width={512} height={512} className="absolute -bottom-8 end-5 size-32 rounded-full border-[6px] border-paper shadow-soft lg:-end-10 lg:size-44" />
        </div>
        <div className="pt-6 lg:pt-0">
          <h2 id="origin" className="text-5xl lg:text-6xl">منخت يعني الكتان</h2>
          <p className="mt-5 text-xl leading-loose lg:text-2xl lg:leading-loose">كلمة مصرية قديمة للقماش اللي أجدادنا لبسوه في حياتهم، وكانوا بيقدموه في المعابد مع أغلى ما عندهم.</p>
          <span aria-hidden="true" className="stitch-x my-7 block w-40" />
          <div className="max-w-xl space-y-4 text-lg text-cocoa">
            <p>من 2023 وإحنا بناخد القماش والخيط ونعمل بيهم حاجات تخص صاحبها لوحده: حرف من اسم مولود، ورد على جاكيت قديم بتحبه، أو تاريخ يوم مش عاوز تنساه.</p>
            <p>وعشان كل قطعة ليها صاحب، ما بنكررش قطعة زي ما هي. اللي عجبك في المعرض بنعمله لك من جديد، باسمك وألوانك.</p>
          </div>
        </div>
      </section>

      <section className="mt-20 lg:mt-28" aria-labelledby="steps">
        <Hem fill="fill-linen" />
        <div className="cloth">
          <div className="shell pt-4 pb-2">
            <h2 id="steps" className="text-4xl lg:text-5xl">إزاي الطلب بيمشي</h2>
            <ol className="relative mt-10 grid gap-10 before:absolute before:start-12 before:top-6 before:bottom-24 before:border-s-2 before:border-dashed before:border-honey md:grid-cols-3 md:gap-8 md:before:inset-x-[16%] md:before:top-12 md:before:bottom-auto md:before:border-s-0 md:before:border-t-2">
              {STEPS.map((step, i) => (
                <li key={step.number} className="relative grid grid-cols-[6rem_1fr] items-start gap-5 md:block md:text-center">
                  <span aria-hidden="true" className="relative grid size-24 place-items-center rounded-full bg-paper p-5 text-bark shadow-soft md:mx-auto">
                    {STEP_ART[i]}
                    <span className="absolute -end-1 -top-1 grid size-9 place-items-center rounded-full bg-honey-light text-lg font-semibold text-espresso">{step.number}</span>
                  </span>
                  <div className="md:mt-5">
                    <h3 className="mx-auto font-body text-lg leading-relaxed font-semibold md:max-w-64 lg:text-xl lg:leading-relaxed">{step.title}</h3>
                    <p className="mt-1 text-cocoa">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <Hem fill="fill-paper" mirrored className="mt-6" />
        </div>
      </section>

      <section id="contact" className="shell scroll-mt-20 pt-10 lg:pt-14" aria-labelledby="contact-title">
        <div className="flex flex-col items-start gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 id="contact-title" className="text-4xl lg:text-5xl">كلمنا</h2>
            <p className="mt-2 max-w-xl text-lg">سؤال، فكرة، أو قطعة محتاجها ليوم معين. ابعت لنا على اللي أسهل لك.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={whatsappUrl("أهلًا منخت، عندي سؤال: ")} target="_blank" rel="noopener" className="btn btn-honey"><WhatsAppIcon />واتساب</a>
            <a href={site.contact.tiktokUrl} target="_blank" rel="noopener" className="btn btn-paper"><TikTokIcon /><bdi>{site.contact.tiktokHandle}</bdi></a>
            <Link href="/custom#order" prefetch={false} className="btn btn-paper">فورم الطلب</Link>
          </div>
        </div>
      </section>
    </>
  );
}
