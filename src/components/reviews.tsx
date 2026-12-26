import { findProduct, reviews, reviewsCopy, site } from "@/lib/data";
import type { Review } from "@/lib/types";
import { Carousel } from "./carousel";
import { TikTokIcon } from "./icons";

export const hasReviews = reviews.length > 0;
/** Says honestly what the section holds: real messages, or that we are still asking permission. */
export const reviewsIntro = hasReviews ? reviewsCopy.intro : reviewsCopy.pendingNote;

function ReviewCard({ review }: { review: Review }) {
  const piece = findProduct(review.product)?.name;
  return (
    <figure className="flex h-full flex-col rounded-[1.75rem] rounded-ss-md border border-flax bg-paper p-6 shadow-soft lg:p-7">
      <blockquote className="text-lg whitespace-pre-line">{review.text}</blockquote>
      <figcaption className="mt-auto pt-4">
        <span aria-hidden="true" className="stitch-x mb-3 block w-26" />
        {review.author && <span className="block font-semibold">{review.author}</span>}
        {piece && <span className="block text-sm text-cocoa">{piece}</span>}
      </figcaption>
    </figure>
  );
}

/** Home page: one row to swipe through. */
export function ReviewCarousel({ header }: { header: React.ReactNode }) {
  return (
    <Carousel label="آراء العملاء" header={header}>
      {reviews.map((review) => <li key={review.id} className="w-[80vw] max-w-sm snap-start"><ReviewCard review={review} /></li>)}
    </Carousel>
  );
}

/** Reviews page: every message at once, each card as tall as its text. */
export function ReviewWall() {
  return (
    <ul className="gap-5 sm:columns-2 lg:columns-3 lg:gap-6">
      {reviews.map((review) => <li key={review.id} className="mb-5 break-inside-avoid lg:mb-6"><ReviewCard review={review} /></li>)}
    </ul>
  );
}

/** Asks for a review, shaped like the message we would send. */
export function ReviewInvite() {
  return (
    <div className="max-w-xl rounded-[1.75rem] rounded-ss-md border border-flax bg-paper p-6 shadow-soft lg:p-8">
      <p className="text-xl font-semibold">وصلتك قطعة من منخت؟</p>
      <p className="mt-2 text-lg">احكي لنا رأيك فيها. مش هننشر كلمة غير لما توافق.</p>
      <a href={site.contact.tiktokUrl} target="_blank" rel="noopener" className="btn btn-honey mt-5"><TikTokIcon />ابعت رأيك على تيك توك</a>
    </div>
  );
}
