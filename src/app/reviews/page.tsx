import type { Metadata } from "next";
import { PageTitle } from "@/components/page-title";
import { ReviewInvite, ReviewWall, hasReviews, reviewsIntro } from "@/components/reviews";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "رسائل عملاء منخت",
  description: hasReviews
    ? "رسايل حقيقية من ناس استلموا قطعهم المطرزة من منخت، منشورة بإذنهم وبنفس كلامهم."
    : "وصلتك قطعة مطرزة من منخت؟ احكي لنا رأيك فيها. رسايل العملاء بتتنشر هنا بإذنهم وبنفس كلامهم.",
  path: "/reviews",
});

export default function ReviewsPage() {
  return (
    <>
      <PageTitle title="رسائل العملاء" intro={reviewsIntro} />
      <div className="shell space-y-12 pt-6">
        {hasReviews && <ReviewWall />}
        <ReviewInvite />
      </div>
    </>
  );
}
