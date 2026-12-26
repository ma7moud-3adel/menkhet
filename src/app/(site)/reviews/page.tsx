import type { Metadata } from "next";
import { reviews } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { ReviewsView } from "@/views/reviews";

export const metadata: Metadata = pageMetadata({
  title: "رسائل عملاء منخت",
  description: reviews.length > 0
    ? "رسايل حقيقية من ناس استلموا قطعهم المطرزة من منخت، منشورة بإذنهم وبنفس كلامهم."
    : "وصلتك قطعة مطرزة من منخت؟ احكي لنا رأيك فيها. رسايل العملاء بتتنشر هنا بإذنهم وبنفس كلامهم.",
  path: "/reviews",
});

export default ReviewsView;
