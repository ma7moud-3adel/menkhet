import type { Metadata } from "next";
import { Suspense } from "react";
import { Carousel } from "@/components/carousel";
import { CustomForm, CustomFormFromUrl } from "@/components/custom-form";
import { IdeaLink } from "@/components/idea-link";
import { PageTitle } from "@/components/page-title";
import { Stitch } from "@/components/stitch";
import { ideaGroups, occasions } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { asset } from "@/lib/urls";

export const metadata: Metadata = pageMetadata({
  title: "تقدر تطلب إيه من منخت | تطريز بالاسم والتاريخ",
  description: "هدايا بالاسم والتاريخ، بيني وسكارف، ميداليات وكي تشين، شنط توت باج وتطريز على ملابسك. اختار فكرة أو احكي لنا فكرتك ونطرزها لك بالإيد.",
  path: "/custom",
});

export default function CustomPage() {
  const form = {
    groups: ideaGroups.map(({ name, designs }) => ({ name, designs: designs.map(({ id, name: design }) => ({ id, name: design })) })),
    occasions: occasions.map((o) => o.name),
  };
  return (
    <>
      <PageTitle title="تقدر تطلب إيه" intro="أفكار نقدر نطرزها لك بالاسم واللون اللي تحبه. قلّب فيها، ولو في بالك حاجة تانية احكي لنا.">
        <nav aria-label="أنواع القطع" className="scroll-x -mx-5 mt-6 flex gap-2.5 px-5 py-1 md:mx-0 md:flex-wrap md:px-0">
          {ideaGroups.map((group) => <a key={group.id} href={`#${group.id}`} className="chip">{group.name}</a>)}
        </nav>
      </PageTitle>

      <div className="shell space-y-14 pt-6 lg:space-y-20">
        {ideaGroups.map((group) => (
          <section key={group.id} id={group.id} className="scroll-mt-24" aria-labelledby={`${group.id}-title`}>
            <Carousel
              label={group.name}
              header={
                <>
                  <h2 id={`${group.id}-title`} className="text-3xl lg:text-4xl">{group.name}</h2>
                  <p className="mt-1 max-w-xl text-cocoa">{group.text}</p>
                </>
              }
            >
              {group.designs.map((design) => (
                <li key={design.id} className="flex w-[72vw] max-w-80 snap-start flex-col lg:w-80">
                  <div className="overflow-hidden rounded-[20px] bg-flax">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={asset(`/images/custom/${design.image}`)} alt={design.alt} width={720} height={720} loading="lazy" decoding="async" className="aspect-square w-full object-cover" />
                  </div>
                  <h3 className="mt-3.5 mb-3 font-body text-lg leading-snug font-semibold">{design.name}</h3>
                  <IdeaLink id={design.id} name={design.name} />
                </li>
              ))}
            </Carousel>
          </section>
        ))}
      </div>

      <section id="order" className="shell mt-16 scroll-mt-20 lg:mt-24" aria-labelledby="order-title">
        <div className="cloth rounded-[2rem] px-5 py-10 sm:px-8 lg:p-14">
          <div className="grid gap-8 lg:grid-cols-[1fr_1.7fr] lg:gap-14">
            <div>
              <h2 id="order-title" className="text-4xl lg:text-5xl">احكي لنا فكرتك</h2>
              <p className="mt-3 max-w-md">املا اللي تعرفه، وهيتكتب لك في رسالة واتساب جاهزة. بنرد عليك ونتفق على الشكل والسعر قبل أول غرزة.</p>
              <Stitch className="mt-6 max-w-52" />
            </div>
            <Suspense fallback={<CustomForm {...form} />}>
              <CustomFormFromUrl {...form} />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}
