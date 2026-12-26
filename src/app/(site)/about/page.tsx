import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { AboutView } from "@/views/about";

export const metadata: Metadata = pageMetadata({
  title: "عن منخت | حكاية الاسم وإزاي بنشتغل",
  description: "منخت يعني الكتان في مصر القديمة. اعرف حكاية الاسم، وإزاي القطعة بتتطرز بالإيد وتتصور لك وتوافق عليها قبل الشحن.",
  path: "/about",
});

export default AboutView;
