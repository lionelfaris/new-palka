export type HsCandidate = { hs6: string; description: string };

const MAX_CANDIDATES = 12;

/**
 * Mengurutkan kode HS menurut kata kunci. Kata yang hanya muncul di dalam "(excl. ...)" tidak dihitung,
 * karena artinya barang itu justru tidak termasuk.
 */
export function rankCandidates(rows: HsCandidate[], keywords: string[]): HsCandidate[] {
  const unique = [...new Map(rows.map((row) => [row.hs6, row])).values()];
  // Angka 0 di belakang berarti tidak dipecah lagi. Kalau ada pecahannya, itu kode lama: 4402.00 dan 4602.10.
  const isOutdated = ({ hs6 }: HsCandidate) => {
    const stem = hs6.replace(/0{1,2}$/, "");
    return stem !== hs6 && unique.some((other) => other.hs6 !== hs6 && other.hs6.startsWith(stem));
  };

  return unique
    .filter((row) => !isOutdated(row))
    .map((row) => {
      const included = row.description.toLowerCase().split("(excl.")[0];
      const positions = keywords.map((word) => included.indexOf(word)).filter((position) => position >= 0);
      return { row, matches: positions.length, position: Math.min(...positions) };
    })
    .filter(({ matches }) => matches > 0)
    .sort((a, b) => b.matches - a.matches || a.position - b.position || a.row.hs6.localeCompare(b.row.hs6))
    .slice(0, MAX_CANDIDATES)
    .map(({ row }) => row);
}
