import { beforeEach, expect, test } from "vitest";
import { REJECT_REASONS, ReviewRunSchema } from "@/lib/contract";
import { PROSPECTS } from "../data";
import {
  approve,
  canApprove,
  getReview,
  nextPending,
  openCompany,
  publish,
  REASONS,
  reject,
  rejectionsOf,
  resetReview,
  tally,
  undo,
  type Review,
} from "./review";

beforeEach(resetReview);

const run = (i: number): Review => getReview().runs[i];
const item = (name: string) => getReview().runs.flatMap(({ items }) => items).find((company) => company.name === name)!;
const finish = (i: number) => {
  for (const { companyId, riskLevel, reviewStatus } of run(i).items) {
    if (reviewStatus !== "pending") continue;
    if (riskLevel === "blocked") reject(companyId, "suspicious");
    else approve(companyId);
  }
};

test("isi kurasi sesuai kontrak dan jelas fiktif", () => {
  for (const review of getReview().runs) {
    expect(ReviewRunSchema.safeParse(review).error).toBeUndefined();
    for (const { name, domain } of review.items) {
      expect(name).toMatch(/^Contoh /);
      expect(domain ?? "x.example").toMatch(/\.example$/);
    }
    for (const { rule, company, found, url } of review.rejections) {
      expect(company).toMatch(/^(Contoh |\[disembunyikan\]$)/);
      expect(url ?? "https://x.example").toMatch(/^https:\/\/[a-z-]+\.example/);
      // SPEC.md bagian 9: nama orang dan email perorangan tidak pernah ditampilkan, termasuk ke kurator.
      if (rule === "V07") expect(company).toBe("[disembunyikan]");
      if (rule === "V10") expect(found).toBe("[disembunyikan]");
    }
  }
});

test("setiap alasan penolakan di kontrak punya label", () => {
  expect(Object.keys(REASONS)).toEqual([...REJECT_REASONS]);
});

test("perusahaan yang ditahan hanya terlihat kurator, dan hanya bisa ditolak", () => {
  const held = run(0).items.filter(({ riskLevel }) => riskLevel === "blocked");
  expect(held).toHaveLength(1);
  const [{ companyId, name }] = held;
  expect(PROSPECTS.some((prospect) => prospect.riskLevel === "blocked" || prospect.companyId === companyId)).toBe(false);

  expect(canApprove(held[0])).toBe(false);
  approve(companyId);
  expect(item(name).reviewStatus).toBe("pending");
  reject(companyId, "suspicious");
  expect(item(name)).toMatchObject({ reviewStatus: "rejected", reviewReason: "suspicious" });
});

test("keputusan membuka perusahaan berikutnya yang belum diperiksa", () => {
  const pending = run(0).items.filter(({ reviewStatus }) => reviewStatus === "pending");
  openCompany(pending[0].companyId);
  approve(pending[0].companyId);
  expect(getReview().companyId).toBe(pending[1].companyId);

  // Yang dilewati tidak terlupakan: setelah yang terakhir, kembali ke awal.
  const last = pending.at(-1)!;
  openCompany(last.companyId);
  reject(last.companyId, "duplicate");
  expect(getReview().companyId).toBe(pending[1].companyId);
});

test("setelah semua diperiksa, yang terbuka langkah Terbitkan", () => {
  finish(0);
  expect(nextPending(run(0), null)).toBeNull();
  expect(getReview().companyId).toBeNull();
});

test("tidak bisa terbit selama masih ada yang belum diperiksa", () => {
  const { id } = run(0).run;
  publish(id);
  expect(run(0).run.status).toBe("review");
  finish(0);
  publish(id);
  expect(run(0).run).toMatchObject({ status: "done" });
  expect(run(0).run.finishedAt).not.toBeNull();
});

test("riset yang sebagian tahapnya gagal terbit sebagai tidak lengkap", () => {
  expect(run(1).run.errorCode).not.toBeNull();
  finish(1);
  publish(run(1).run.id);
  expect(run(1).run.status).toBe("partial");
});

test("yang sudah terbit tidak bisa diubah", () => {
  finish(0);
  publish(run(0).run.id);
  const before = run(0);
  reject(before.items[0].companyId, "other");
  undo();
  expect(run(0)).toEqual(before);
});

test("keputusan terakhir bisa diurungkan, lalu perusahaannya terbuka lagi", () => {
  const first = run(0).items.find(({ reviewStatus }) => reviewStatus === "pending")!;
  const before = tally(run(0));
  reject(first.companyId, "other", "Sudah pindah usaha");
  expect(item(first.name)).toMatchObject({ reviewStatus: "rejected", note: "Sudah pindah usaha" });
  undo();
  expect(item(first.name)).toMatchObject({ reviewStatus: "pending", reviewReason: null, note: undefined });
  expect(getReview()).toMatchObject({ companyId: first.companyId, last: null });
  expect(tally(run(0))).toEqual(before);
});

test("jumlahnya selalu genap", () => {
  const { approved, rejected, pending } = tally(run(0));
  expect(approved + rejected + pending).toBe(run(0).items.length);
  expect(pending).toBeGreaterThan(1);
});

test("klaim yang dibuang validator tampil di perusahaannya", () => {
  const dropped = run(0).rejections.filter(({ action }) => action === "evidence_dropped");
  expect(dropped.length).toBeGreaterThan(0);
  for (const { company } of dropped) {
    expect(rejectionsOf(run(0), item(company)).length, company).toBeGreaterThan(0);
  }
  // Kutipan yang dibuang tidak boleh muncul lagi sebagai bukti.
  for (const { company, quote } of dropped) {
    expect(item(company).evidence.some((evidence) => evidence.quote === quote)).toBe(false);
  }
});
