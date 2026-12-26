import type { Metadata } from "next";
import { Suspense } from "react";
import { FilteredGallery, Gallery } from "@/components/gallery";
import { PageTitle } from "@/components/page-title";
import { categories, products } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "معرض منخت | كل القطع المطرزة بالإيد",
  description: "كل شغل منخت في مكان واحد: طارات حروف، ملابس مطرزة يدوياً، هدايا مناسبات ولوحات بفكرتك. اختار اللي يعجبك واطلب واحدة زيها.",
  path: "/gallery",
});

export default function GalleryPage() {
  const data = { products, categories };
  return (
    <>
      <PageTitle title="المعرض" intro="كل قطعة هنا اتطرزت فعلًا بالإيد. عجبتك واحدة؟ نعمل لك زيها باسمك وألوانك." />
      <div className="shell pt-4">
        {/* The fallback is the full gallery, so search engines and slow phones get every piece. */}
        <Suspense fallback={<Gallery {...data} category="" />}>
          <FilteredGallery {...data} />
        </Suspense>
      </div>
    </>
  );
}
