import { readFile } from "node:fs/promises";
import path from "node:path";

/** Satu-satunya produk yang punya data contoh di data/samples. */
const SAMPLE_HS6 = "440220";

/** DATA_SOURCE=sample memakai data/samples, supaya bisa bekerja tanpa internet. */
export const isSampleMode = () => process.env.DATA_SOURCE === "sample";

export async function readSample(url: string): Promise<unknown> {
  const { host, pathname, searchParams } = new URL(url);
  if (pathname === "/Commodity") return readJson("hmrc-commodity.json");
  if (!url.includes(SAMPLE_HS6)) throw new Error(`Data contoh hanya ada untuk kode ${SAMPLE_HS6}`);
  if (host === "api.uktradeinfo.com") return readJson(`hmrc-${SAMPLE_HS6}.json`);

  // Contoh Comtrade hanya ada untuk 2025. Tahun lain dianggap belum dilaporkan.
  if (searchParams.get("period") !== "2025") return { data: [] };
  const direction = searchParams.get("flowCode") === "X" ? "ekspor" : "impor";
  return readJson(`comtrade-${SAMPLE_HS6}-2025-${direction}.json`);
}

async function readJson(file: string): Promise<unknown> {
  return JSON.parse(await readFile(path.join(process.cwd(), "data", "samples", file), "utf8"));
}
