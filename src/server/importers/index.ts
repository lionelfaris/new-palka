import { cacheLife, cacheTag } from "next/cache";
import { addMonths } from "@/lib/format";
import { fetchImportRecords } from "@/server/sources/hmrc";
import { summarizeImporters, type ImporterSummary } from "./summarize";

/** Data HMRC terbit sekitar dua bulan setelah bulannya, jadi ambil lebih dari 12 bulan ke belakang. */
const LOOKBACK_MONTHS = 18;

export type ImporterResult = ImporterSummary & { fetchedAt: string };

/** Importir Inggris untuk satu kode HS6. Setelah tugas A1, fungsi ini membaca database. */
export async function getImporters(hs6: string): Promise<ImporterResult> {
  "use cache";
  cacheLife("days");
  cacheTag(`trade-${hs6}`);

  const now = new Date();
  const thisMonth = now.getUTCFullYear() * 100 + now.getUTCMonth() + 1;
  const records = await fetchImportRecords(hs6, addMonths(thisMonth, -LOOKBACK_MONTHS));
  return { ...summarizeImporters(records), fetchedAt: now.toISOString() };
}
