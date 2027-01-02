import { countryName, productOf } from "../data";
import type { Removal } from "./removals";
import { tally, type Review } from "./review";

// Semua yang menunggu keputusan admin, dari tenggat terdekat.

type Common = { id: string; title: string; dueIn: number };
export type Work = (Common & { kind: "review"; review: Review }) | (Common & { kind: "removal"; request: Removal });

export const reviewTitle = ({ items, run }: Review) =>
  `${productOf(items[0].hs6).short} di ${countryName(run.country)}`;

export function waitingWork(reviews: readonly Review[], removals: readonly Removal[]): Work[] {
  const work: Work[] = [
    ...reviews
      .filter(({ run }) => run.status === "review")
      .map((review): Work => ({
        kind: "review",
        id: review.run.id,
        title: reviewTitle(review),
        dueIn: review.dueIn,
        review,
      })),
    ...removals
      .filter(({ decision }) => decision === null)
      .map((request): Work => ({
        kind: "removal",
        id: request.id,
        title: request.company,
        dueIn: request.dueIn,
        request,
      })),
  ];
  return work.sort((a, b) => a.dueIn - b.dueIn);
}

/** Masih ada yang harus diperiksa, atau tinggal diterbitkan. */
export const isReadyToPublish = (review: Review) => tally(review).pending === 0;

export function dueText(hours: number): string {
  if (hours <= 0) return "Sekarang";
  if (hours <= 12) return `Sisa ${hours} jam`;
  if (hours <= 24) return "Besok";
  return `${Math.ceil(hours / 24)} hari lagi`;
}
