import { tool } from "ai";
import { z } from "zod";
import { Hs6Schema } from "@/lib/contract";
import { filterImporters } from "@/lib/filter-importers";
import { formatHs, monthLong } from "@/lib/format";
import type { View } from "@/lib/view";
import { searchHsCodes } from "@/server/hs";
import { getImporters } from "@/server/importers";
import { getMarkets } from "@/server/markets";
import { mirrorRatio } from "@/server/markets/rows";

const COUNTRY_NAME: Record<string, string> = { GB: "Inggris", NL: "Belanda", SA: "Arab Saudi" };
/** Cukup untuk disebut AI. Daftar lengkapnya tampil di tabel, tidak perlu dikirim ke AI. */
const TOP_ROWS = 10;

const hs6 = Hs6Schema.describe("Kode HS 6 angka tanpa titik, misalnya 440220");
const productName = z
  .string()
  .max(60)
  .describe("Nama singkat produk dalam bahasa Indonesia, misalnya: arang tempurung");

/** Alat yang boleh dipakai AI. Semua angka berasal dari sini, bukan dari ingatan AI. */
export const tools = {
  searchHsCodes: tool({
    description:
      "Mencari kode HS di uraian resmi HMRC. Pakai kalau kode produknya belum pasti. Hasilnya diurutkan dari yang paling cocok.",
    inputSchema: z.object({
      keywords: z
        .array(z.string().regex(/^[a-z-]{3,20}$/))
        .min(1)
        .max(4)
        .describe(
          "Kata benda bahasa Inggris, satu kata per isian, huruf kecil. Pakai istilah bea cukai, misalnya: charcoal, shell",
        ),
    }),
    execute: async ({ keywords }) => ({ codes: await searchHsCodes(keywords) }),
  }),

  showImporters: tool({
    description:
      "Menampilkan tabel perusahaan Inggris yang tercatat mengimpor satu kode HS dalam 12 bulan terakhir. Panggil lagi dengan saringan baru untuk pertanyaan lanjutan.",
    inputSchema: z.object({
      hs6,
      productName,
      onlyRegular: z.boolean().optional().describe("true untuk importir rutin saja, yaitu tercatat di 3 bulan atau lebih"),
      search: z.string().max(60).optional().describe("Saring menurut kata di nama perusahaan, kota, atau kode pos"),
    }),
    execute: async ({ hs6, productName, onlyRegular = false, search = "" }) => {
      const { window, importers, hiddenPersons } = await getImporters(hs6);
      const shown = filterImporters(importers, { onlyRegular, search });
      const view: View = { hs6, productName, tab: "importers", onlyRegular, search };
      return {
        view,
        code: formatHs(hs6),
        period: window.length > 0 ? `${monthLong(window[0])} sampai ${monthLong(window[window.length - 1])}` : null,
        total: importers.length,
        regular: importers.filter((importer) => importer.regular).length,
        shown: shown.length,
        hiddenPersons,
        top: shown.slice(0, TOP_ROWS).map(({ name, town, months }) => ({ name, town, months: months.length })),
      };
    },
  }),

  showMarkets: tool({
    description:
      "Menampilkan nilai impor tahunan satu kode HS di Inggris, Belanda, dan Arab Saudi, dari UN Comtrade. Negara lain belum tersedia.",
    inputSchema: z.object({ hs6, productName }),
    execute: async ({ hs6, productName }) => {
      const { rows } = await getMarkets(hs6);
      const view: View = { hs6, productName, tab: "markets", onlyRegular: false, search: "" };
      return {
        view,
        code: formatHs(hs6),
        countries: rows.map((row) => ({
          country: COUNTRY_NAME[row.country] ?? row.country,
          year: row.year,
          importsTotalUsd: row.importsTotalUsd,
          importsFromIndonesiaUsd: row.importsFromIdUsd,
          exportsReportedByIndonesiaUsd: row.exportsFromIdUsd,
          recordsDifferBy: row.warnings.includes("mirror_gap") ? mirrorRatio(row) : null,
        })),
      };
    },
  }),
};
