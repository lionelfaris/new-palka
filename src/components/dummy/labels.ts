import type { Prospect } from "./data";

/** Label skor dari SPEC.md bagian 11. */
export const fitLabel = (score: number) => (score >= 80 ? "Sangat cocok" : score >= 60 ? "Cocok" : "Perlu dicek");

/** Teks risiko dari SPEC.md bagian 12. Kata "aman", "terpercaya", dan "terverifikasi" tidak boleh dipakai. */
export function riskText({ riskLevel, riskChecks }: Pick<Prospect, "riskLevel" | "riskChecks">): string {
  const ran = riskChecks.filter((check) => check.result !== "unknown").length;
  return {
    low: `Belum ditemukan tanda bahaya dari ${ran} pemeriksaan`,
    medium: "Ada yang perlu dicek",
    high: "Risiko tinggi: cek dulu sebelum menghubungi",
    unknown: "Data belum cukup untuk menilai",
    blocked: "Tidak ditampilkan",
  }[riskLevel];
}

/** Lebih pendek, untuk tabel. Teks lengkapnya ada di panel bukti. */
export const RISK_SHORT: Record<Prospect["riskLevel"], string> = {
  low: "Belum ada tanda bahaya",
  medium: "Ada yang perlu dicek",
  high: "Risiko tinggi",
  unknown: "Data belum cukup",
  blocked: "Tidak ditampilkan",
};

export const ROLE_LABEL: Record<Prospect["role"], string> = {
  importer_distributor: "Importir dan distributor",
  wholesaler: "Grosir",
  manufacturer_user: "Pabrik pemakai bahan",
  retailer: "Toko ritel",
  horeca: "Kafe, restoran, atau hotel",
  agent_broker: "Agen atau broker",
  unknown: "Perannya belum jelas",
};

export const EVIDENCE_LABEL: Record<Prospect["evidence"][number]["type"], string> = {
  customs_record: "Catatan impor resmi",
  own_site_import: "Situs perusahaan",
  own_site_product: "Situs perusahaan",
  regulatory_register: "Daftar regulator",
  trade_show: "Pameran dagang",
  news: "Berita",
  buy_request: "Permintaan pembelian",
  directory: "Direktori bisnis",
};

export const CHECK_LABEL: Record<Prospect["riskChecks"][number]["code"], string> = {
  sanctions_name: "Daftar sanksi",
  registry_status: "Registri perusahaan",
  domain_age: "Umur domain",
  email_domain: "Domain email",
  site_health: "Kondisi situs",
  address_consistency: "Kecocokan alamat",
  identity_conflict: "Kontak yang dipakai bersama",
};

/** Bagian skor beserta nilai tertingginya, dari SPEC.md bagian 11. */
export const SCORE_PARTS: readonly { key: keyof Prospect["scoreParts"]; label: string; max: number }[] = [
  { key: "evidence", label: "Kekuatan bukti", max: 40 },
  { key: "product", label: "Kesesuaian produk", max: 20 },
  { key: "role", label: "Peran perusahaan", max: 15 },
  { key: "recency", label: "Kebaruan bukti", max: 10 },
  { key: "contact", label: "Kontak yang tersedia", max: 10 },
  { key: "indonesia", label: "Kaitan dengan Indonesia", max: 5 },
];
