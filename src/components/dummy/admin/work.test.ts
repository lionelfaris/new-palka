import { beforeEach, expect, test } from "vitest";
import { getRemovals, markFake, resetRemovals } from "./removals";
import { approve, getReview, publish, reject, resetReview } from "./review";
import { dueText, waitingWork } from "./work";

beforeEach(() => {
  resetReview();
  resetRemovals();
});

const waiting = () => waitingWork(getReview().runs, getRemovals());

test("pekerjaan diurutkan dari tenggat terdekat", () => {
  const due = waiting().map(({ dueIn }) => dueIn);
  expect(due.length).toBe(getReview().runs.length + getRemovals().length);
  expect(due).toEqual([...due].sort((a, b) => a - b));
  // SPEC.md bagian 6: kurasi paling lama satu hari kerja. Permintaan hapus tiga hari kerja.
  for (const work of waiting()) expect(work.dueIn).toBeLessThanOrEqual(work.kind === "review" ? 24 : 72);
});

test("yang sudah selesai tidak menunggu lagi", () => {
  const before = waiting().length;
  markFake(getRemovals()[0].id);
  expect(waiting()).toHaveLength(before - 1);

  const review = getReview().runs[0];
  for (const { companyId, reviewStatus, riskLevel } of review.items) {
    if (reviewStatus === "pending") (riskLevel === "blocked" ? () => reject(companyId, "suspicious") : () => approve(companyId))();
  }
  // Semua sudah diperiksa, tetapi belum diterbitkan: masih menunggu.
  expect(waiting()).toHaveLength(before - 1);
  publish(review.run.id);
  expect(waiting()).toHaveLength(before - 2);
});

test("tenggat ditulis tanpa tanggal", () => {
  expect(dueText(0)).toBe("Sekarang");
  expect(dueText(3)).toBe("Sisa 3 jam");
  expect(dueText(20)).toBe("Besok");
  expect(dueText(24)).toBe("Besok");
  expect(dueText(44)).toBe("2 hari lagi");
  expect(dueText(68)).toBe("3 hari lagi");
});
