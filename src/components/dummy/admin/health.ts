import { SOURCES } from "@/server/sources/registry";

// Keadaan layanan dan kesalahan contoh. Di versi jadi, angkanya dari catatan pemakaian dan Sentry (SPEC.md bagian 19).

export type Service = { name: string; status: "ok" | "slow" | "down"; effect: string };

export const STATUS_TEXT: Record<Service["status"], string> = {
  ok: "lancar",
  slow: "lambat",
  down: "tidak menjawab",
};

export const SERVICES: readonly Service[] = [
  { name: SOURCES.comtrade.name, status: "slow", effect: "Angka pasar muncul sekitar 20 detik lebih lama." },
  { name: SOURCES.hmrc_uk.name, status: "ok", effect: "Daftar importir Inggris terakhir diambil tadi pagi." },
  { name: "AI", status: "ok", effect: "Membaca halaman dan menulis draf seperti biasa." },
];

/** Yang bermasalah disebut satu per satu, yang lancar cukup sekali. */
export function servicesText(services: readonly Service[]): string {
  const troubled = services.filter(({ status }) => status !== "ok");
  if (troubled.length === 0) return "Semua layanan lancar.";
  const names = new Intl.ListFormat("id-ID").format(troubled.map(({ name, status }) => `${name} ${STATUS_TEXT[status]}`));
  return troubled.length < services.length ? `${names}, layanan lain lancar.` : `${names}.`;
}

/** Kesalahan 24 jam terakhir. Kodenya sama dengan yang tampil di halaman error. */
export const FAILURES: readonly { what: string; times: number; last: string; after: string; code?: string }[] = [
  {
    what: "UN Comtrade tidak menjawab",
    times: 2,
    last: "40 menit lalu",
    after: "Permintaannya diulang dan berhasil.",
  },
  {
    what: "Layar Laporan gagal dibuka",
    times: 1,
    last: "5 jam lalu",
    after: "Satu orang mengalaminya.",
    code: "3914067728",
  },
];
