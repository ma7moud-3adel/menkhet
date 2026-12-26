import { PageTitle } from "@/components/page-title";
import { ReviewInvite, ReviewWall, reviewsIntro } from "@/components/reviews";
import { reviews } from "@/lib/data";

export function ReviewsView() {
  return (
    <>
      <PageTitle title="رسائل العملاء" intro={reviewsIntro()} />
      <div className="shell space-y-12 pt-6">
        {reviews.length > 0 && <ReviewWall />}
        <ReviewInvite />
      </div>
    </>
  );
}
