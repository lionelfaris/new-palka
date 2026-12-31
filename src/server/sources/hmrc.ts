import { z } from "zod";
import { fetchJson } from "./http";

const API = "https://api.uktradeinfo.com/";

const line = z.string().nullish();
const PageSchema = z.object({
  value: z.array(
    z.object({
      MonthId: z.number().int(),
      TraderId: z.number().int(),
      Trader: z
        .object({
          CompanyName: z.string(),
          Address1: line,
          Address2: line,
          Address3: line,
          Address4: line,
          Address5: line,
          PostCode: line,
        })
        .nullable(),
    }),
  ),
  "@odata.nextLink": z.string().optional(),
});

/** Satu importir pada satu bulan. HMRC tidak menyebut negara asal maupun jumlah barangnya. */
export type ImportRecord = {
  traderId: number;
  /** YYYYMM */
  month: number;
  name: string;
  address: string[];
  postcode: string | null;
};

/** Alamat permintaan untuk semua importir satu kode HS6 sejak bulan tertentu. */
export function importRecordsUrl(hs6: string, fromMonth: number): string {
  // CommodityId adalah kode 8 digit sebagai angka, jadi satu HS6 mencakup 100 angka.
  const first = Number(hs6) * 100;
  const filter = `CommodityId ge ${first} and CommodityId le ${first + 99} and MonthId ge ${fromMonth}`;
  // Spasi harus menjadi %20. URLSearchParams mengubahnya menjadi tanda tambah.
  return `${API}Import?$filter=${encodeURIComponent(filter)}&$expand=Trader`;
}

export async function fetchImportRecords(hs6: string, fromMonth: number): Promise<ImportRecord[]> {
  const records: ImportRecord[] = [];
  let url: string | undefined = importRecordsUrl(hs6, fromMonth);
  while (url) {
    // Satu halaman berisi paling banyak 40.000 baris. Tautan lanjutan hanya diikuti kalau tetap di HMRC.
    if (!url.startsWith(API)) throw new Error("Tautan halaman lanjutan HMRC tidak dikenal");
    const page: z.infer<typeof PageSchema> = PageSchema.parse(await fetchJson(url));
    for (const { TraderId, MonthId, Trader } of page.value) {
      if (!Trader) continue;
      records.push({
        traderId: TraderId,
        month: MonthId,
        name: Trader.CompanyName.trim(),
        address: cleanAddress([
          Trader.Address1,
          Trader.Address2,
          Trader.Address3,
          Trader.Address4,
          Trader.Address5,
        ]),
        postcode: Trader.PostCode?.trim() || null,
      });
    }
    url = page["@odata.nextLink"];
  }
  return records;
}

const cleanAddress = (lines: (string | null | undefined)[]) =>
  lines.map((text) => text?.trim() ?? "").filter((text) => text !== "" && text !== "-");

const CommodityPageSchema = z.object({
  value: z.array(z.object({ Hs6Code: z.string(), Hs6Description: z.string().nullable() })),
});

/** Kode HS6 yang uraian resminya memuat salah satu kata kunci (bahasa Inggris, huruf kecil). */
export async function fetchCommodities(keywords: string[]): Promise<{ hs6: string; description: string }[]> {
  const filter = keywords.map((word) => `contains(tolower(Hs6Description),'${word}')`).join(" or ");
  const url = `${API}Commodity?$filter=${encodeURIComponent(filter)}&$select=Hs6Code,Hs6Description&$top=500`;
  return CommodityPageSchema.parse(await fetchJson(url)).value.map(({ Hs6Code, Hs6Description }) => ({
    hs6: Hs6Code,
    description: Hs6Description?.trim() ?? "",
  }));
}

/**
 * Halaman resmi satu importir. Ejaannya harus persis: huruf kecil, semua karakter selain huruf dan angka
 * menjadi satu tanda hubung, lalu nomor importir. Ejaan yang salah diarahkan HMRC ke halaman error.
 */
export function hmrcTraderUrl(name: string, traderId: number): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `https://www.uktradeinfo.com/traders/${slug}-${traderId}`;
}
