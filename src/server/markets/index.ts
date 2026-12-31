import { cacheLife, cacheTag } from "next/cache";
import type { MarketRow } from "@/lib/contract";
import { fetchTradeValues } from "@/server/sources/comtrade";
import { toMarketRow } from "./rows";

export type MarketResult = { rows: MarketRow[]; fetchedAt: string };

/** Angka negara pilot untuk satu kode HS6, dari pasar terbesar. Tiap negara memakai tahun terbaru yang dilaporkannya. */
export async function getMarkets(hs6: string): Promise<MarketResult> {
  const year = await latestCompleteYear();
  const latest = await getMarketYear(hs6, year);
  let rows = latest.rows;
  if (rows.some(notReported)) {
    const previous = (await getMarketYear(hs6, year - 1)).rows;
    rows = rows.map((row, i) => (notReported(row) && !notReported(previous[i]) ? previous[i] : row));
  }
  rows = rows.toSorted((a, b) => (b.importsTotalUsd ?? -1) - (a.importsTotalUsd ?? -1));
  return { rows, fetchedAt: latest.fetchedAt };
}

const notReported = (row: MarketRow) => row.importsTotalUsd === null;

/** Setelah tugas A1, fungsi ini membaca database. */
async function getMarketYear(hs6: string, year: number): Promise<MarketResult> {
  "use cache";
  cacheLife("days");
  cacheTag(`trade-${hs6}`);

  const values = await fetchTradeValues(hs6, year);
  return { rows: values.map((value) => toMarketRow(value, year)), fetchedAt: new Date().toISOString() };
}

/** Data satu tahun biasanya baru lengkap di pertengahan tahun berikutnya. */
async function latestCompleteYear(): Promise<number> {
  "use cache";
  cacheLife("days");

  const now = new Date();
  return now.getUTCFullYear() - (now.getUTCMonth() >= 6 ? 1 : 2);
}
