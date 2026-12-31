import type { MarketRow } from "@/lib/contract";
import type { TradeValues } from "@/server/sources/comtrade";

/** Dua sisi catatan dianggap berbeda jauh kalau selisihnya lebih dari ini. */
const MIRROR_GAP = 2;

/** Negara yang daftar importirnya terbuka untuk umum. Belanda dan Arab Saudi belum ditemukan. */
const HAS_IMPORTER_LIST = new Set(["GB"]);

/** Perbandingan sisi yang besar dan yang kecil. null kalau salah satunya tidak dilaporkan atau nol. */
export function mirrorRatio(row: Pick<MarketRow, "importsFromIdUsd" | "exportsFromIdUsd">): number | null {
  const { importsFromIdUsd: a, exportsFromIdUsd: b } = row;
  return a && b ? Math.max(a, b) / Math.min(a, b) : null;
}

export function toMarketRow(values: TradeValues, year: number): MarketRow {
  const warnings: MarketRow["warnings"] = [];
  if (values.importsTotalUsd === null) warnings.push("not_reported");
  if ((mirrorRatio(values) ?? 0) > MIRROR_GAP) warnings.push("mirror_gap");
  return {
    ...values,
    year,
    hasOfficialImporterList: HAS_IMPORTER_LIST.has(values.country),
    researchAvailable: false, // risetnya dibangun di tugas A3 sampai A5
    warnings,
  };
}
