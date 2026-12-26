"use client";

import Link from "next/link";

/** Fills the order form with one design and goes down to it. */
export function IdeaLink({ id, name }: { id: string; name: string }) {
  return (
    <Link
      href={`/custom?idea=${id}#order`}
      // The router skips the jump on the first choice, because only the query changes. So we do it here.
      scroll={false}
      onClick={() => document.getElementById("order")?.scrollIntoView()}
      className="btn btn-paper mt-auto w-full hover:bg-honey-light hover:text-espresso"
      aria-label={`اطلب فكرة زي دي: ${name}`}
    >
      اطلب فكرة زي دي
    </Link>
  );
}
