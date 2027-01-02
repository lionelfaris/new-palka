/** Nama aplikasi. Ganti di sini saja kalau namanya berubah. */
export const APP_NAME = "Kairou";

export type Product = {
  hs6: string;
  /** Untuk daftar pilihan. */
  name: string;
  /** Untuk di tengah kalimat, misalnya "mengimpor arang tempurung". */
  inSentence: string;
};

/** Calon produk pilot dari SPEC.md bagian 3.2. */
export const PRODUCTS: readonly Product[] = [
  { hs6: "440220", name: "Arang tempurung", inSentence: "arang tempurung" },
  { hs6: "440290", name: "Arang kayu lain", inSentence: "arang kayu lain" },
  { hs6: "080111", name: "Kelapa parut kering", inSentence: "kelapa parut kering" },
  {
    hs6: "530500",
    name: "Serat kelapa, abaka, dan rami",
    inSentence: "serat kelapa, abaka, dan rami",
  },
  { hs6: "151311", name: "Minyak kelapa mentah", inSentence: "minyak kelapa mentah" },
  { hs6: "151319", name: "Minyak kelapa lainnya", inSentence: "minyak kelapa lainnya" },
  { hs6: "090111", name: "Kopi hijau", inSentence: "kopi hijau" },
];
