import { Suspense } from "react";
import { FilteredGallery, Gallery } from "@/components/gallery";
import { PageTitle } from "@/components/page-title";
import { categories, products } from "@/lib/data";

export function GalleryView() {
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
