import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { GalleryView } from "@/views/gallery";

export const metadata: Metadata = pageMetadata({
  title: "معرض منخت | كل القطع المطرزة بالإيد",
  description: "كل شغل منخت في مكان واحد: طارات حروف، ملابس مطرزة يدوياً، هدايا مناسبات ولوحات بفكرتك. اختار اللي يعجبك واطلب واحدة زيها.",
  path: "/gallery",
});

export default GalleryView;
