import { addMonths } from "@/lib/format";
import { looksLikePerson } from "@/server/research/matching/names";
import { hmrcTraderUrl, type ImportRecord } from "@/server/sources/hmrc";

/** Panjang jendela yang ditampilkan. */
export const WINDOW_MONTHS = 12;
/** Tercatat di bulan sebanyak ini atau lebih berarti importir rutin (SPEC.md bagian 7.3). */
export const REGULAR_MONTHS = 3;

export type Importer = {
  id: number;
  name: string;
  /** Kota atau daerah, kalau bisa dikenali dari alamat di HMRC. */
  town: string | null;
  postcode: string | null;
  /** Bulan yang tercatat, YYYYMM, dari yang terlama. */
  months: number[];
  regular: boolean;
  evidenceUrl: string;
};

export type ImporterSummary = {
  /** Dua belas bulan berurutan, YYYYMM, dari yang terlama. Kosong kalau tidak ada catatan. */
  window: number[];
  importers: Importer[];
  /** Importir yang namanya terlihat seperti perorangan. Dihitung, tetapi tidak ditampilkan. */
  hiddenPersons: number;
};

export function summarizeImporters(records: ImportRecord[]): ImporterSummary {
  if (records.length === 0) return { window: [], importers: [], hiddenPersons: 0 };

  const latest = records.reduce((max, record) => Math.max(max, record.month), 0);
  const window = Array.from({ length: WINDOW_MONTHS }, (_, i) => addMonths(latest, i - WINDOW_MONTHS + 1));

  // Satu importir bisa muncul beberapa kali: satu baris per bulan per kode 8 digit.
  const byTrader = new Map<number, { record: ImportRecord; months: Set<number> }>();
  for (const record of records) {
    if (record.month < window[0]) continue;
    const found = byTrader.get(record.traderId);
    if (found) found.months.add(record.month);
    else byTrader.set(record.traderId, { record, months: new Set([record.month]) });
  }

  const importers: Importer[] = [];
  let hiddenPersons = 0;
  for (const { record, months } of byTrader.values()) {
    if (looksLikePerson(record.name)) {
      hiddenPersons++;
      continue;
    }
    importers.push({
      id: record.traderId,
      name: record.name,
      ...locationOf(record),
      months: [...months].sort((a, b) => a - b),
      regular: months.size >= REGULAR_MONTHS,
      evidenceUrl: hmrcTraderUrl(record.name, record.traderId),
    });
  }

  importers.sort(
    (a, b) =>
      b.months.length - a.months.length ||
      (b.months.at(-1) ?? 0) - (a.months.at(-1) ?? 0) ||
      a.name.localeCompare(b.name, "en"),
  );
  return { window, importers, hiddenPersons };
}

function locationOf({ address, postcode }: ImportRecord): Pick<Importer, "town" | "postcode"> {
  // Kadang HMRC mengisi alamat kantornya sendiri, jadi alamat itu bukan milik perusahaannya.
  if (/^hm revenue/i.test(address[0] ?? "")) return { town: null, postcode: null };
  // Kota biasanya ada di baris terakhir, kadang setelah koma: "115 EXAMPLE HILL, LEEDS".
  const last = address.at(-1)?.split(",").at(-1)?.trim();
  // Teks yang memuat angka biasanya nama jalan, bukan kota.
  return { town: last && !/\d/.test(last) ? titleCase(last) : null, postcode };
}

const titleCase = (text: string) => text.toLowerCase().replace(/(^|[\s.-])\p{L}/gu, (match) => match.toUpperCase());
