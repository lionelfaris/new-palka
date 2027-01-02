import { createStore } from "../create-store";
import type { User } from "./users";

// Biaya contoh. Harga satuannya dari SPEC.md bagian 23, jumlah pemakaiannya fiktif.

export type Day = { runs: number; drafts: number; messages: number };

/** Satu riset penuh: 25 pencarian web, lalu AI yang membaca hasilnya. */
const SEARCH_USD = 0.25;
const READING_USD = 0.03 + 0.084 + 0.002;
const DRAFT_USD = 0.008;
const MESSAGE_USD = 0.001;
export const RUN_USD = SEARCH_USD + READING_USD;

/** Empat belas hari terakhir, hari ini paling akhir. */
export const DAYS: readonly Day[] = [
  { runs: 2, drafts: 3, messages: 14 },
  { runs: 5, drafts: 4, messages: 22 },
  { runs: 4, drafts: 6, messages: 31 },
  { runs: 8, drafts: 9, messages: 40 },
  { runs: 3, drafts: 5, messages: 18 },
  { runs: 0, drafts: 1, messages: 4 },
  { runs: 1, drafts: 0, messages: 6 },
  { runs: 6, drafts: 7, messages: 28 },
  { runs: 9, drafts: 8, messages: 44 },
  { runs: 11, drafts: 12, messages: 52 },
  { runs: 7, drafts: 9, messages: 37 },
  { runs: 3, drafts: 2, messages: 12 },
  { runs: 2, drafts: 1, messages: 9 },
  { runs: 6, drafts: 4, messages: 30 },
];

export const partsOf = ({ runs, drafts, messages }: Day) => [
  { label: "Pencarian web", usd: runs * SEARCH_USD },
  { label: "AI membaca halaman", usd: runs * READING_USD },
  { label: "Draf pesan dan obrolan", usd: drafts * DRAFT_USD + messages * MESSAGE_USD },
];
export const costOf = (day: Day) => partsOf(day).reduce((sum, { usd }) => sum + usd, 0);

/** Berapa riset penuh yang muat. Tambahan kecil itu menahan galat pembulatan angka desimal. */
export const runsWithin = (usd: number) => Math.max(0, Math.floor(usd / RUN_USD + 1e-9));

/** Berapa riset hari itu yang akan ditahan kalau batasnya segini. Draf dan obrolan selalu didahulukan. */
export const held = (day: Day, limit: number) =>
  Math.max(0, day.runs - runsWithin(limit - costOf({ ...day, runs: 0 })));

/** Kalau semua eksportir memakai seluruh jatahnya di hari yang sama. */
export function worstDay(users: readonly User[], perUser: number) {
  const exporters = users.filter(({ role, access }) => role === "user" && access !== "revoked").length;
  return { exporters, runs: exporters * perUser };
}

// ---------- Batas ----------
/** SPEC.md bagian 21: MAX_DAILY_USD dan RUNS_PER_USER_PER_DAY. */
export const MAX_DAILY = 8;
export const MAX_PER_USER = 5;
/** Satu riset berhenti sendiri di angka ini. */
export const MAX_RUN_USD = 0.5;

export type Limits = { daily: number; perUser: number };
const store = createStore<Limits>({ daily: 6, perUser: 3 });
export const getLimits = store.get;
export const useLimits = store.useStore;
export const resetLimits = store.reset;

/** Kenapa orang ini belum bisa memulai riset baru, atau null. Teksnya dari SPEC.md bagian 15.3. */
export function pauseReason({ daily, perUser }: Limits, user: User | null | undefined): string | null {
  if (runsWithin(daily - costOf(DAYS[DAYS.length - 1])) === 0) {
    return "Riset baru sedang dijeda sampai besok. Hasil lama tetap bisa dibuka.";
  }
  return user && user.runsToday >= perUser
    ? "Kuota riset hari ini sudah terpakai. Kuota kembali pukul 00.00 WIB."
    : null;
}

const within = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function setLimits(patch: Partial<Limits>) {
  const { daily, perUser } = { ...store.get(), ...patch };
  store.set({ daily: within(daily, 0, MAX_DAILY), perUser: within(perUser, 1, MAX_PER_USER) });
}
