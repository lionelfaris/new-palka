import { useSyncExternalStore } from "react";
import { prospectByName, recognize, type Country, type Hs6, type Search } from "./data";

// Ingatan bersama untuk tampilan dummy: dari halaman depan sampai laporan. Tidak disimpan ke mana pun,
// jadi semuanya kembali seperti semula saat halaman dimuat ulang.

/**
 * Jalan menuju buyer, dari pedoman merek hal. 19 dan 28. SPEC.md bagian 15.2 punya tujuh status,
 * jadi keduanya perlu disamakan dulu sebelum layar ini disambungkan ke data asli.
 */
export const STATUSES = ["Cocok", "Dihubungi", "Dibalas", "Meeting"] as const;
export const CONTACTED = 1;
export const REPLIED = 2;
export const NEXT_STEPS = [
  "Tulis pesan pertama",
  "Belum dibalas, coba lagi Selasa",
  "Balas hari ini",
  "Siapkan sampel dan harga",
];

export type Saved = { id: string; status: number };

type State = {
  question: string;
  /** Langkah di layar Cari prospek. */
  phase: "ask" | "choose" | "run" | "failed" | "crash" | "done";
  search: Search;
  /** Riset berikutnya dibuat gagal. Cara memicunya ada di SPEC.md bagian 21.1. */
  willFail: boolean;
  saved: readonly Saved[];
  /** Prospek yang sedang dibuatkan pesan. */
  recipient: string;
  /** Draf yang sudah diubah, per prospek, alasan, dan bahasa. */
  drafts: Readonly<Record<string, string>>;
  /** Kabar terakhir untuk pembaca layar. */
  notice: string;
};

const START: readonly [name: string, status: number][] = [
  ["Contoh Charcoal Ltd", 2],
  ["Contoh Shisha Supplies Ltd", 1],
  ["Contoh Grill & Co Ltd", 0],
  ["Contoh Kolen B.V.", 3],
  ["Contoh Food Service Ltd", 0],
  ["Contoh Shisha Groothandel B.V.", 1],
];

export const INITIAL: State = {
  question: "",
  phase: "ask",
  search: { hs6: "440220", country: "GB", condition: 0 },
  willFail: false,
  saved: START.map(([name, status]) => ({ id: prospectByName(name).companyId, status })),
  recipient: prospectByName("Contoh Grill & Co Ltd").companyId,
  drafts: {},
  notice: "",
};

let state = INITIAL;
const listeners = new Set<() => void>();

function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const getState = () => state;
export const useDummy = () => useSyncExternalStore(subscribe, getState, () => INITIAL);

// ---------- Mencari ----------
/**
 * Menerima pertanyaan, lalu lanjut ke pilihan kode HS kalau produknya ada di contoh. Dua kata memicu keadaan gagal
 * supaya bisa dilihat: "gagal" untuk risetnya (SPEC.md bagian 21.1), dan "rusak" untuk layarnya.
 */
export function ask(question: string) {
  const willFail = /\bgagal\b/i.test(question);
  const crash = /\brusak\b/i.test(question);
  const hs6 = recognize(question) ?? (willFail || crash ? "440220" : null);
  set(
    hs6
      ? { question, willFail, phase: crash ? "crash" : "choose", search: { ...state.search, hs6, condition: 0 } }
      : { question, willFail, phase: "ask" },
  );
}

export const isUnknown = ({ question }: State) => question !== "" && recognize(question) === null;

export const startRun = (hs6: Hs6, country: Country) =>
  set({ phase: "run", search: { hs6, country, condition: 0 } });
export const finishRun = () => set({ phase: "done" });
/** Gagalnya sekali saja, supaya "Coba lagi" terlihat hasilnya. */
export const failRun = () => set({ phase: "failed", willFail: false });
export const backTo = (phase: "ask" | "choose") => set({ phase });

export const changeSearch = (patch: Partial<Search>) => set({ search: { ...state.search, ...patch } });

/** Dari halaman depan: pencariannya sudah lengkap, jadi langsung ke hasil. */
export const showResults = (search: Search) => set({ search, phase: "done" });

// ---------- Daftar ----------
export const statusOf = (saved: readonly Saved[], id: string) => saved.find((entry) => entry.id === id)?.status ?? null;

export function save(id: string, name: string) {
  if (statusOf(state.saved, id) !== null) return;
  set({ saved: [{ id, status: 0 }, ...state.saved], notice: `${name} masuk Daftar.` });
}

export const remove = (id: string, name: string) =>
  set({ saved: state.saved.filter((entry) => entry.id !== id), notice: `${name} dihapus dari Daftar.` });

/** Mengubah status. Prospek yang belum ada di Daftar sekaligus dimasukkan. */
export function setStatus(id: string, status: number, name: string) {
  const saved =
    statusOf(state.saved, id) === null
      ? [{ id, status }, ...state.saved]
      : state.saved.map((entry) => (entry.id === id ? { id, status } : entry));
  set({ saved, notice: `${name}: ${STATUSES[status]}.` });
}

// ---------- Pesan ----------
export const writeTo = (id: string) => set({ recipient: id });
export const editDraft = (key: string, body: string) => set({ drafts: { ...state.drafts, [key]: body } });
export const notify = (notice: string) => set({ notice });

// ---------- Laporan ----------
/** Angka contoh dari pedoman merek hal. 19. Daftar di dummy hanya sebagian kecil darinya. */
export const FUNNEL = { checked: 1240, stages: [86, 32, 9, 3] };

const reached = (saved: readonly Saved[], stage: number) => saved.filter(({ status }) => status >= stage).length;

/** Angka contoh, ditambah atau dikurangi perubahan status di Daftar. Menyimpan prospek tidak menambah yang cocok. */
export const funnelStages = (saved: readonly Saved[]) =>
  FUNNEL.stages.map((count, stage) =>
    stage === 0 ? count : count + reached(saved, stage) - reached(INITIAL.saved, stage),
  );
