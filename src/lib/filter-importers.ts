import type { Importer } from "@/server/importers/summarize";

/** Saringan yang sama dipakai tabel di layar dan AI, supaya jumlahnya selalu cocok. */
export function filterImporters(
  importers: Importer[],
  { onlyRegular, search }: { onlyRegular: boolean; search: string },
): Importer[] {
  const query = search.trim().toLowerCase();
  // "london" tidak boleh ikut menampilkan Londonderry. Potongan kata seperti "lond" tetap dicari apa adanya.
  const isTown = importers.some(({ town }) => hasWords(town, query));
  const matches = ({ name, town, postcode }: Importer) =>
    name.toLowerCase().includes(query) ||
    postcode?.toLowerCase().includes(query) ||
    (isTown ? hasWords(town, query) : town?.toLowerCase().includes(query));
  return importers.filter((importer) => (!onlyRegular || importer.regular) && matches(importer));
}

const hasWords = (text: string | null, words: string) => text !== null && spaced(text).includes(spaced(words));
const spaced = (text: string) => ` ${text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `;
