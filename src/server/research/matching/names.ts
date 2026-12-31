// Fungsi murni dari SPEC.md Lampiran E.1. Jangan mengimpor database, jaringan, atau AI di folder ini.

const SUFFIXES = new Set(
  (
    "ltd limited llc llp lp inc incorporated corp corporation co company plc gmbh ag kg ug bv nv vof " +
    "sarl sas sa srl spa sl pty est establishment wll fze fzco fzc dmcc kk ذمم"
  ).split(" "),
);
/** "perusahaan" dan "badan usaha" dalam bahasa Arab, setelah tanda bacanya dibuang. */
const PREFIXES = new Set(["شركة", "موسسة"]);

const words = (name: string) =>
  name
    .normalize("NFKD")
    .replace(/\p{M}|\u0640/gu, "")
    .toLowerCase()
    .replace(/['’`]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .split(" ");

/** Nama tanpa tanda baca dan tanpa akhiran badan usaha, untuk dibandingkan dengan nama lain. */
export function normalizeName(name: string): string {
  let parts = words(name);
  if (parts.length > 1 && PREFIXES.has(parts[0])) parts = parts.slice(1);
  for (let changed = true; changed && parts.length > 1; ) {
    changed = false;
    // Gabungkan 1–3 kata terakhir, supaya "B.V." dan "LI MITED" tetap dikenali
    for (const size of [1, 2, 3]) {
      if (parts.length > size && SUFFIXES.has(parts.slice(-size).join(""))) {
        parts = parts.slice(0, -size);
        changed = true;
        break;
      }
    }
    if (parts.length > 1 && parts.at(-1) === "and") {
      parts = parts.slice(0, -1);
      changed = true;
    }
  }
  return parts.join(" ");
}

const BUSINESS_WORDS = new Set(
  (
    "trading trader traders food foods import imports importer importers export exports group international global " +
    "supply supplies supplier suppliers wholesale wholesaler wholesalers distribution distributor distributors " +
    "enterprise enterprises service services product products store stores shop cafe lounge restaurant coffee " +
    "coconut charcoal shisha hookah sons bros brothers partner partners holding holdings industries solutions " +
    "market markets farm farms centre center events groothandel handel handelsonderneming winkel importeur " +
    "مجموعة متجر مصنع للتجارة التجارية للاستيراد"
  ).split(" "),
);

/** Hanya untuk nama dari daftar resmi. Kalau ragu, anggap perorangan supaya namanya tidak tampil. */
export function looksLikePerson(name: string): boolean {
  const main = name.split(/\s+(?:t\/a|trading as)\s+/i)[0];
  if (/^(mr|mrs|ms|miss|dr)\.?\s/i.test(main)) return true;
  const all = words(main);
  if (normalizeName(main) !== all.join(" ")) return false; // punya akhiran atau awalan badan usaha
  const core = all.filter((word) => word !== "and");
  return (
    core.length >= 2 &&
    core.length <= 4 &&
    core.every((word) => /^\p{L}+$/u.test(word)) &&
    !core.some((word) => BUSINESS_WORDS.has(word))
  );
}
