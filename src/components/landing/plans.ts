// Paket contoh. Nama, harga, dan isinya belum diputuskan, jadi jangan dipakai sebagai harga sungguhan.

type Plan = {
  name: string;
  audience: string;
  /** Rupiah per bulan. */
  price: number;
  /** Per bulan. Satu pencarian berarti satu produk di satu negara. */
  searches: number;
};

/** Dari yang termurah. */
export const PLANS: readonly Plan[] = [
  { name: "Gratis", audience: "Untuk mencoba satu produk dulu.", price: 0, searches: 3 },
  { name: "Dasar", audience: "Untuk yang mencari buyer pertama.", price: 199_000, searches: 10 },
  { name: "Rutin", audience: "Untuk yang mencari buyer setiap minggu.", price: 499_000, searches: 30 },
  { name: "Tim", audience: "Untuk tim ekspor dengan banyak produk.", price: 1_290_000, searches: 100 },
];

const perSearch = ({ price, searches }: Plan) => price / searches;
/** Paket berbayar dengan harga per pencarian paling rendah. */
export const BEST_VALUE = PLANS.filter(({ price }) => price > 0).reduce((best, plan) =>
  perSearch(plan) < perSearch(best) ? plan : best,
);

export type FeatureValue = boolean | number | "Tanpa batas";
type Feature = {
  label: string;
  /** Satu isi untuk setiap paket, urutannya sama dengan PLANS. */
  values: readonly [FeatureValue, FeatureValue, FeatureValue, FeatureValue];
};
const ALL_PLANS = [true, true, true, true] as const;

export const FEATURES: readonly { group: string; features: readonly Feature[] }[] = [
  {
    group: "Cari prospek",
    features: [
      { label: "Negara yang bisa dicari", values: [1, 3, 3, 3] },
      { label: "Saran kode HS dari nama produk", values: ALL_PLANS },
      { label: "Kutipan dan tautan bukti setiap perusahaan", values: ALL_PLANS },
      { label: "Skor kecocokan 0 sampai 100", values: ALL_PLANS },
      { label: "Indikasi risiko dari tujuh pemeriksaan", values: ALL_PLANS },
    ],
  },
  {
    group: "Hubungi buyer",
    features: [
      { label: "Draf pesan per bulan", values: [3, 50, 200, 1000] },
      { label: "Draf dalam bahasa Inggris", values: ALL_PLANS },
      { label: "Draf dalam bahasa Belanda", values: [false, false, true, true] },
    ],
  },
  {
    group: "Kelola follow-up",
    features: [
      { label: "Prospek di Daftar", values: [20, 200, 1000, "Tanpa batas"] },
      { label: "Status setiap prospek", values: ALL_PLANS },
      { label: "Unduh daftar sebagai CSV", values: [false, true, true, true] },
      { label: "Laporan dari cocok sampai meeting", values: [false, false, true, true] },
    ],
  },
  {
    group: "Tim dan bantuan",
    features: [
      { label: "Anggota tim", values: [1, 1, 3, 10] },
      { label: "Bantuan lewat email", values: [false, true, true, true] },
      { label: "Pendampingan saat mulai", values: [false, false, false, true] },
    ],
  },
];
