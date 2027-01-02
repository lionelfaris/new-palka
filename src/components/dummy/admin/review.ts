import type { REJECT_REASONS, ReviewRun } from "@/lib/contract";
import { createStore } from "../create-store";
import { build, PROSPECTS, type Country, type Hs6, type Prospect } from "../data";

// Riset yang menunggu diperiksa sebelum tampil ke eksportir. Bentuknya sama dengan ReviewRun di kontrak,
// jadi nanti cukup diganti dengan data dari server. Aturannya di SPEC.md bagian 9, 15.1, dan 16.

export type Reason = (typeof REJECT_REASONS)[number];

/** Urutannya sama dengan kontrak. Nomornya dipakai sebagai tombol 1 sampai 8. */
export const REASONS: Record<Reason, string> = {
  not_a_buyer: "Bukan pembeli",
  wrong_product: "Produknya salah",
  wrong_country: "Negaranya salah",
  evidence_unclear: "Buktinya tidak jelas",
  duplicate: "Perusahaan ganda",
  inactive: "Sudah tidak aktif",
  suspicious: "Mencurigakan",
  other: "Alasan lain",
};

export type ReviewItem = Prospect &
  Pick<ReviewRun["items"][number], "reviewStatus" | "possibleDuplicate"> & {
    reviewReason: Reason | null;
    /** Hanya untuk "Alasan lain". */
    note?: string;
  };
export type Rejection = ReviewRun["rejections"][number];
export type Review = Omit<ReviewRun, "items"> & {
  items: readonly ReviewItem[];
  /** Kenapa hasilnya tidak lengkap, dalam kalimat. */
  incomplete: string | null;
  /** Sisa waktu memeriksa, dalam jam. */
  dueIn: number;
};

// ---------- Contoh ----------
const HELD = build(
  {
    name: "Contoh Ember Trading Ltd",
    city: "London",
    role: "importer_distributor",
    months: "000110000100",
    sells: "We sell coconut charcoal and smoking accessories.",
    risk: "sanctioned",
  },
  "440220",
  "GB",
  900,
);

type Start = Partial<Pick<ReviewItem, "reviewStatus" | "reviewReason" | "possibleDuplicate">>;

function startItems(hs6: Hs6, country: Country, start: Record<string, Start> = {}, extra: Prospect[] = []) {
  return [...PROSPECTS.filter((prospect) => prospect.hs6 === hs6 && prospect.country === country), ...extra].map(
    (prospect): ReviewItem => ({
      ...prospect,
      reviewStatus: "pending",
      reviewReason: null,
      possibleDuplicate: null,
      ...start[prospect.name],
    }),
  );
}

const START: readonly Review[] = [
  {
    run: {
      id: "00000000-0000-4000-8000-000000009001",
      productId: "00000000-0000-4000-8000-000000009101",
      country: "GB",
      status: "review",
      stage: null,
      counters: { records: 33, searches: 24, pages: 118, candidates: 11, accepted: 9, rejected: 2 },
      errorCode: null,
      createdAt: "2026-12-28T03:00:00Z",
      finishedAt: null,
    },
    productName: "Briket arang tempurung",
    items: startItems(
      "440220",
      "GB",
      {
        "Contoh Charcoal Ltd": { reviewStatus: "approved" },
        "Contoh Shisha Supplies Ltd": { reviewStatus: "approved" },
        "Contoh Grill & Co Ltd": { reviewStatus: "approved" },
        "Contoh BBQ Store Ltd": {
          possibleDuplicate: { companyId: "00000000-0000-4000-8000-000000009201", name: "Contoh BBQ Stores Ltd" },
        },
      },
      [HELD],
    ),
    rejections: [
      {
        rule: "V02",
        company: "Contoh Import Export Ltd",
        expected: "Kutipannya ada di halaman",
        found: "Tidak ditemukan",
        quote: "We import coconut charcoal from Indonesia every month.",
        url: "https://contoh-import-export.example/about",
        action: "evidence_dropped",
      },
      {
        rule: "V03",
        company: "Contoh Food Service Ltd",
        expected: "Kutipannya menyebut produk ini",
        found: "Hanya menyebut gas",
        quote: "We also deliver bottled gas and firelighters.",
        url: "https://contoh-food-service.example/products",
        action: "evidence_dropped",
      },
      {
        rule: "V10",
        company: "Contoh BBQ Store Ltd",
        expected: "Email umum perusahaan",
        found: "[disembunyikan]",
        quote: null,
        url: "https://contoh-bbq-store.example/contact",
        action: "email_dropped",
      },
      {
        rule: "V11",
        company: "Contoh Ember Trading Ltd",
        expected: "Namanya tidak ada di daftar sanksi",
        found: "Persis sama",
        quote: null,
        url: null,
        action: "company_held",
      },
      {
        rule: "V05",
        company: "Contoh Freight Ltd",
        expected: "Perannya calon pembeli",
        found: "Jasa pengiriman",
        quote: "We clear customs for importers across the UK.",
        url: "https://contoh-freight.example/",
        action: "company_rejected",
      },
      {
        rule: "V07",
        company: "[disembunyikan]",
        expected: "Nama badan usaha",
        found: "Terlihat seperti nama perorangan",
        quote: null,
        url: "https://bea-cukai.example/",
        action: "company_rejected",
      },
    ],
    incomplete: null,
    dueIn: 3,
  },
  {
    run: {
      id: "00000000-0000-4000-8000-000000009002",
      productId: "00000000-0000-4000-8000-000000009102",
      country: "NL",
      status: "review",
      stage: null,
      counters: { records: 0, searches: 25, pages: 71, candidates: 4, accepted: 3, rejected: 1 },
      errorCode: "PROVIDER_BUSY",
      createdAt: "2026-12-28T06:00:00Z",
      finishedAt: null,
    },
    productName: "Kopi hijau",
    items: startItems("090111", "NL"),
    rejections: [
      {
        rule: "V04",
        company: "Contoh Coffee House N.V.",
        expected: "Alamatnya di Belanda",
        found: "Alamatnya di Belgia",
        quote: "Our roastery is located in Antwerp.",
        url: "https://contoh-coffee-house.example/contact",
        action: "company_rejected",
      },
    ],
    incomplete: "sebagian situs perusahaan tidak menjawab",
    dueIn: 20,
  },
];

// ---------- Ingatan ----------
type State = {
  runs: readonly Review[];
  /** Riset yang sedang dibuka. */
  runId: string;
  /** Perusahaan yang sedang dibaca. null berarti langkah terakhir: terbitkan. */
  companyId: string | null;
  /** Keputusan terakhir, supaya bisa diurungkan. */
  last: string | null;
};

const firstPending = ({ items }: Review) => items.find(({ reviewStatus }) => reviewStatus === "pending")?.companyId ?? null;

const store = createStore<State>({
  runs: START,
  runId: START[0].run.id,
  companyId: firstPending(START[0]),
  last: null,
});
export const getReview = store.get;
export const useReview = store.useStore;
export const resetReview = store.reset;

export const openedRun = ({ runs, runId }: State) => runs.find(({ run }) => run.id === runId)!;

export function openRun(runId: string) {
  const review = getReview().runs.find(({ run }) => run.id === runId)!;
  store.set({ runId, companyId: firstPending(review), last: null });
}
export const openCompany = (companyId: string | null) => store.set({ companyId });

// ---------- Aturan ----------
/** Nama yang persis sama dengan daftar sanksi hanya bisa ditolak. */
export const canApprove = ({ riskLevel }: ReviewItem) => riskLevel !== "blocked";

export function tally({ items }: Review) {
  const count = (status: ReviewItem["reviewStatus"]) => items.filter(({ reviewStatus }) => reviewStatus === status).length;
  return { approved: count("approved"), rejected: count("rejected"), pending: count("pending") };
}

/** Yang belum diperiksa setelah perusahaan ini. Kalau sudah di ujung, kembali dari awal. */
export function nextPending({ items }: Review, after: string | null): string | null {
  const from = items.findIndex(({ companyId }) => companyId === after) + 1;
  const ordered = [...items.slice(from), ...items.slice(0, from)];
  return ordered.find(({ reviewStatus }) => reviewStatus === "pending")?.companyId ?? null;
}

/** Yang dibuang validator dari perusahaan ini. Perusahaannya sendiri bisa tetap layak. */
export const rejectionsOf = ({ rejections }: Review, { name }: ReviewItem) =>
  rejections.filter(({ company }) => company === name);

/** Perusahaan yang sudah gugur sebelum sampai ke kurator. */
export const rejectedByValidator = ({ rejections }: Review) =>
  rejections.filter(({ action }) => action === "company_rejected");

// ---------- Keputusan ----------
function decide(companyId: string, patch: Pick<ReviewItem, "reviewStatus" | "reviewReason" | "note">) {
  const review = getReview().runs.find(({ items }) => items.some((item) => item.companyId === companyId))!;
  // Yang sudah terbit sudah dibaca eksportir, jadi tidak boleh berubah diam-diam.
  if (review.run.status !== "review") return null;
  const changed: Review = {
    ...review,
    items: review.items.map((item) => (item.companyId === companyId ? { ...item, ...patch } : item)),
  };
  store.set({ runs: getReview().runs.map((entry) => (entry === review ? changed : entry)) });
  return changed;
}

function decideAndMoveOn(companyId: string, patch: Parameters<typeof decide>[1]) {
  const changed = decide(companyId, patch);
  if (changed) store.set({ companyId: nextPending(changed, companyId), last: companyId });
}

export function approve(companyId: string) {
  const item = getReview().runs.flatMap(({ items }) => items).find((entry) => entry.companyId === companyId)!;
  if (canApprove(item)) {
    decideAndMoveOn(companyId, { reviewStatus: "approved", reviewReason: null, note: undefined });
  }
}

export const reject = (companyId: string, reason: Reason, note?: string) =>
  decideAndMoveOn(companyId, { reviewStatus: "rejected", reviewReason: reason, note });

export function undo() {
  const { last } = getReview();
  if (last && decide(last, { reviewStatus: "pending", reviewReason: null, note: undefined })) {
    store.set({ companyId: last, last: null });
  }
}

export function publish(runId: string) {
  store.set({
    last: null,
    runs: getReview().runs.map((review) =>
      review.run.id === runId && review.run.status === "review" && tally(review).pending === 0
        ? {
            ...review,
            run: {
              ...review.run,
              status: review.run.errorCode ? "partial" : "done",
              finishedAt: new Date().toISOString(),
            },
          }
        : review,
    ),
  });
}
