import { createStore } from "../create-store";
import type { Country } from "../data";

// Permintaan hapus data dari perusahaan yang tercantum. Aturannya di SPEC.md bagian 14 dan 18: perusahaannya
// langsung disembunyikan, lalu admin memeriksa dalam tiga hari kerja apakah permintaannya sah.

export type Removal = {
  id: string;
  company: string;
  country: Country;
  domain: string;
  /** Domain email pengirimnya saja. Alamat lengkapnya milik perorangan, jadi tidak ditampilkan. */
  senderDomain: string | null;
  evidenceCount: number;
  /** Di berapa hasil riset perusahaan ini pernah tampil. */
  results: number;
  since: string;
  /** Sisa waktu memeriksa, dalam jam. */
  dueIn: number;
  decision: "removed" | "fake" | null;
};

const START: readonly Removal[] = [
  {
    id: "lilin",
    company: "Contoh Lilin Craft Ltd",
    country: "GB",
    domain: "contoh-lilin-craft.example",
    senderDomain: "contoh-lilin-craft.example",
    evidenceCount: 3,
    results: 2,
    since: "Masuk kemarin",
    dueIn: 44,
    decision: null,
  },
  {
    id: "kokos",
    company: "Contoh Kokos Handel B.V.",
    country: "NL",
    domain: "contoh-kokos-handel.example",
    senderDomain: "email-gratis.example",
    evidenceCount: 5,
    results: 4,
    since: "Masuk 3 jam lalu",
    dueIn: 68,
    decision: null,
  },
];

const store = createStore({ removals: START });
export const getRemovals = () => store.get().removals;
export const useRemovals = () => store.useStore().removals;
export const resetRemovals = store.reset;

/** Domain yang sama persis, atau subdomainnya. Yang hanya mirip tidak dianggap sama. */
export function sameOwner(senderDomain: string | null, domain: string): boolean {
  const sender = senderDomain?.toLowerCase();
  return sender === domain || !!sender?.endsWith(`.${domain}`);
}

/** Selama belum terbukti palsu, perusahaannya tidak tampil di hasil mana pun. */
export const isHidden = ({ decision }: Removal) => decision !== "fake";

function change(id: string, from: Removal["decision"], patch: Partial<Removal>) {
  store.set({
    removals: getRemovals().map((request) =>
      request.id === id && request.decision === from ? { ...request, ...patch } : request,
    ),
  });
}

/** Sah: perusahaan, bukti, dan email pengirimnya dihapus. Catatannya tetap ada supaya datanya tidak terambil lagi. */
export const removeCompany = (id: string) =>
  change(id, null, { decision: "removed", senderDomain: null, evidenceCount: 0 });

export const markFake = (id: string) => change(id, null, { decision: "fake" });
export const undoFake = (id: string) => change(id, "fake", { decision: null });
