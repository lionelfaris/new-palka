import type { CompanyDetail } from "@/lib/contract";
import { addMonths, formatHs, monthLong, splitMonth } from "@/lib/format";

// Data untuk tampilan dummy. Semua perusahaan, orang, dan angkanya fiktif, dan namanya selalu diawali "Contoh".
// Bentuknya sama dengan CompanyDetail di kontrak, jadi nanti cukup diganti dengan data dari server.

export type Hs6 = "440220" | "090111" | "080111";
export type Country = CompanyDetail["country"];

export type Prospect = CompanyDetail & {
  hs6: Hs6;
  /** Jabatannya saja. Nama orang tidak disimpan, jadi di layar selalu tertulis [Nama buyer]. */
  buyer: string;
  /** Dua belas tanda 0/1 mulai MONTHS[0]. Kosong untuk negara tanpa daftar importir resmi. */
  months: string | null;
};

export const MONTHS = Array.from({ length: 12 }, (_, i) => addMonths(202511, i));

export const COUNTRIES: readonly { code: Country; name: string; source: string; official: boolean }[] = [
  { code: "GB", name: "Inggris", source: "Ada daftar importir resmi per bulan.", official: true },
  {
    code: "NL",
    name: "Belanda",
    source: "Belum ada daftar resmi. Buktinya dari situs perusahaan dan pameran.",
    official: false,
  },
  {
    code: "SA",
    name: "Arab Saudi",
    source: "Belum ada daftar resmi, dan draf pesannya belum dibuka.",
    official: false,
  },
];
export const countryName = (code: Country) => COUNTRIES.find((country) => country.code === code)!.name;

type DummyProduct = {
  hs6: Hs6;
  name: string;
  /** Lebih pendek, untuk kalimat pencarian. */
  short: string;
  english: string;
  dutch: string;
  /** Kata yang dikenali di kotak pertanyaan. Yang lebih khusus ditulis lebih dulu. */
  words: RegExp;
  codes: readonly { hs6: string; name: string; reason: string }[];
};

export const DUMMY_PRODUCTS: readonly DummyProduct[] = [
  {
    hs6: "440220",
    name: "briket arang tempurung",
    short: "briket arang",
    english: "coconut shell charcoal briquettes",
    dutch: "briketten van kokosnootschil",
    words: /briket|arang|charcoal|shisha/i,
    codes: [
      { hs6: "440220", name: "Arang dari tempurung atau biji", reason: "Briket Anda dibuat dari tempurung kelapa." },
      { hs6: "440290", name: "Arang kayu lain", reason: "Dipakai kalau bahannya kayu, bukan tempurung." },
    ],
  },
  {
    hs6: "090111",
    name: "kopi hijau",
    short: "kopi hijau",
    english: "green coffee",
    dutch: "groene koffie",
    words: /kopi|coffee|robusta|arabika/i,
    codes: [
      { hs6: "090111", name: "Kopi mentah, tidak didekafeinasi", reason: "Kopi hijau berarti bijinya belum digongseng." },
      { hs6: "090121", name: "Kopi gongseng, tidak didekafeinasi", reason: "Dipakai kalau kopinya sudah digongseng." },
    ],
  },
  {
    hs6: "080111",
    name: "kelapa parut kering",
    short: "kelapa parut",
    english: "desiccated coconut",
    dutch: "gedroogde geraspte kokos",
    words: /kelapa|coconut|kokos/i,
    codes: [
      { hs6: "080111", name: "Kelapa kering", reason: "Kelapa parut kering termasuk kelapa yang dikeringkan." },
      { hs6: "080119", name: "Kelapa lainnya", reason: "Dipakai untuk kelapa segar." },
    ],
  },
];
export const productOf = (hs6: Hs6) => DUMMY_PRODUCTS.find((product) => product.hs6 === hs6)!;

type Counts = {
  /** Berapa perusahaan yang diperiksa. */
  checked: number;
  /** Berapa yang cocok untuk setiap syarat, urutannya sama dengan conditionsOf. Yang pertama: semua yang cocok. */
  matched: readonly [number, number, number, number];
};

/** Angka contoh. Perusahaan contohnya sendiri hanya sebagian kecil darinya. */
export const COUNTS: Record<Hs6, Record<Country, Counts>> = {
  "440220": {
    GB: { checked: 1240, matched: [86, 41, 12, 23] },
    NL: { checked: 640, matched: [31, 17, 11, 14] },
    SA: { checked: 518, matched: [24, 13, 9, 10] },
  },
  "090111": {
    GB: { checked: 2310, matched: [143, 74, 19, 58] },
    NL: { checked: 1105, matched: [67, 36, 22, 29] },
    SA: { checked: 870, matched: [38, 16, 24, 12] },
  },
  "080111": {
    GB: { checked: 980, matched: [52, 27, 8, 15] },
    NL: { checked: 560, matched: [29, 15, 7, 11] },
    SA: { checked: 430, matched: [17, 8, 6, 9] },
  },
};

// ---------- Perusahaan ----------
export type Row = {
  name: string;
  city: string;
  role: CompanyDetail["role"];
  /** Bulan impor, mulai MONTHS[0]. */
  months?: string;
  /** Kalimat di situsnya. Selalu mulai dengan "We", karena dipakai lagi di draf pesan. */
  imports?: string;
  sells?: string;
  fair?: true;
  register?: true;
  indonesia?: true;
  match?: CompanyDetail["productMatch"];
  contact?: "form" | "free" | "none";
  risk?: "young" | "check" | "lookalike" | "thin" | "sanctioned";
};

const ROWS: Record<Hs6, Record<Country, Row[]>> = {
  "440220": {
    GB: [
      {
        name: "Contoh Charcoal Ltd",
        city: "Manchester",
        role: "importer_distributor",
        months: "111111111101",
        imports: "We import natural coconut charcoal for shisha lounges across the UK.",
      },
      {
        name: "Contoh Shisha Supplies Ltd",
        city: "Birmingham",
        role: "wholesaler",
        months: "111011011010",
        imports: "We supply Indonesian coconut briquettes to shisha bars in the Midlands.",
        indonesia: true,
        contact: "form",
      },
      {
        name: "Contoh Grill & Co Ltd",
        city: "Leeds",
        role: "importer_distributor",
        months: "001101010010",
        sells: "We sell restaurant charcoal and barbecue briquettes.",
        match: "other_form",
      },
      {
        name: "Contoh Food Service Ltd",
        city: "London",
        role: "importer_distributor",
        months: "000001001000",
        sells: "We deliver charcoal and dry goods to restaurants in London.",
        match: "same_hs6",
        contact: "form",
        risk: "young",
      },
      {
        name: "Contoh BBQ Store Ltd",
        city: "Bristol",
        role: "retailer",
        months: "000000000011",
        sells: "We stock coconut shell briquettes for home barbecues.",
        contact: "free",
        risk: "check",
      },
      {
        name: "Contoh Import Export Ltd",
        city: "Glasgow",
        role: "agent_broker",
        months: "010100000000",
        sells: "We trade coconut charcoal from Indonesia.",
        indonesia: true,
        contact: "free",
        risk: "lookalike",
      },
      {
        name: "Contoh Hookah Lounge Group Ltd",
        city: "London",
        role: "horeca",
        sells: "We use coconut charcoal in all six of our lounges.",
        fair: true,
      },
      {
        name: "Contoh General Trading Ltd",
        city: "Newport",
        role: "unknown",
        months: "000000001000",
        match: "same_hs6",
        contact: "none",
        risk: "thin",
      },
    ],
    NL: [
      {
        name: "Contoh Kolen B.V.",
        city: "Rotterdam",
        role: "importer_distributor",
        imports: "We import coconut briquettes from Indonesia and supply wholesalers in the Benelux.",
        fair: true,
        indonesia: true,
      },
      {
        name: "Contoh Shisha Groothandel B.V.",
        city: "Den Haag",
        role: "wholesaler",
        imports: "We deliver coconut charcoal to shisha shops in the Netherlands and Belgium.",
        contact: "form",
      },
      {
        name: "Contoh Horeca Supply B.V.",
        city: "Utrecht",
        role: "importer_distributor",
        sells: "We sell charcoal and kitchen supplies to restaurants.",
        fair: true,
        match: "other_form",
      },
      {
        name: "Contoh Barbecue Winkel B.V.",
        city: "Eindhoven",
        role: "retailer",
        sells: "We sell coconut briquettes for home barbecues.",
        risk: "young",
      },
    ],
    SA: [
      {
        name: "Contoh Gulf Charcoal Co.",
        city: "Jeddah",
        role: "importer_distributor",
        imports: "We import coconut charcoal from Indonesia for shisha cafés in the Kingdom.",
        fair: true,
        indonesia: true,
        contact: "form",
      },
      {
        name: "Contoh Red Sea Trading Co.",
        city: "Riyadh",
        role: "wholesaler",
        imports: "We import charcoal and supply cafés in Riyadh.",
        contact: "free",
        risk: "check",
      },
      {
        name: "Contoh Hospitality Supply Co.",
        city: "Dammam",
        role: "importer_distributor",
        sells: "We supply charcoal and tableware to hotels.",
        fair: true,
        match: "other_form",
      },
    ],
  },
  "090111": {
    GB: [
      {
        name: "Contoh Coffee Traders Ltd",
        city: "London",
        role: "importer_distributor",
        months: "111111111111",
        imports: "We import green coffee from Sumatra, Ethiopia and Brazil.",
        indonesia: true,
        contact: "form",
      },
      {
        name: "Contoh Roastery Ltd",
        city: "Bristol",
        role: "manufacturer_user",
        months: "101101101101",
        imports: "We import our own green beans and roast them in Bristol.",
      },
      {
        name: "Contoh Speciality Beans Ltd",
        city: "Edinburgh",
        role: "wholesaler",
        months: "010010010010",
        imports: "We source single-origin lots from Sulawesi and Java.",
        indonesia: true,
        contact: "form",
        match: "other_form",
      },
      {
        name: "Contoh Micro Roaster Ltd",
        city: "Cardiff",
        role: "manufacturer_user",
        months: "000000000001",
        sells: "We roast small batches for cafés in Cardiff.",
        risk: "young",
      },
      {
        name: "Contoh Foods Group Ltd",
        city: "Birmingham",
        role: "manufacturer_user",
        months: "000000110000",
        sells: "We blend coffee for supermarkets and offices.",
        match: "same_hs6",
        contact: "form",
      },
      {
        name: "Contoh Café Supplies Ltd",
        city: "Liverpool",
        role: "retailer",
        sells: "We sell green beans to home roasters.",
      },
    ],
    NL: [
      {
        name: "Contoh Koffie Import B.V.",
        city: "Amsterdam",
        role: "importer_distributor",
        imports: "We import green coffee from Indonesia, Vietnam and Colombia.",
        fair: true,
        indonesia: true,
      },
      {
        name: "Contoh Branderij B.V.",
        city: "Haarlem",
        role: "manufacturer_user",
        imports: "We buy green beans directly and roast them in Haarlem.",
      },
      {
        name: "Contoh Specialty Trade B.V.",
        city: "Rotterdam",
        role: "wholesaler",
        sells: "We offer green coffee lots to small roasters.",
        fair: true,
        contact: "form",
      },
    ],
    SA: [
      {
        name: "Contoh Qahwa Import Co.",
        city: "Riyadh",
        role: "importer_distributor",
        imports: "We import green coffee from Yemen, Ethiopia and Indonesia for roasters.",
        fair: true,
        indonesia: true,
      },
      {
        name: "Contoh Roasting House Co.",
        city: "Jeddah",
        role: "manufacturer_user",
        sells: "We roast and pack coffee for cafés in Jeddah.",
        fair: true,
        contact: "form",
      },
    ],
  },
  "080111": {
    GB: [
      {
        name: "Contoh Bakery Ingredients Ltd",
        city: "Bradford",
        role: "importer_distributor",
        months: "110111101111",
        imports: "We import desiccated coconut, nuts and dried fruit for bakeries.",
      },
      {
        name: "Contoh World Foods Ltd",
        city: "Leicester",
        role: "wholesaler",
        months: "100100100100",
        imports: "We stock coconut products from Indonesia and the Philippines.",
        indonesia: true,
        contact: "form",
      },
      {
        name: "Contoh Confectionery Ltd",
        city: "York",
        role: "manufacturer_user",
        months: "011011010110",
        sells: "We make coconut sweets and chocolate bars.",
        contact: "form",
      },
      {
        name: "Contoh Health Foods Ltd",
        city: "Brighton",
        role: "retailer",
        months: "000000000110",
        sells: "We sell organic coconut flakes online.",
        match: "other_form",
      },
      {
        name: "Contoh Oriental Grocers Ltd",
        city: "Coventry",
        role: "unknown",
        months: "001000000000",
        match: "same_hs6",
        contact: "none",
        risk: "thin",
      },
    ],
    NL: [
      {
        name: "Contoh Ingredients B.V.",
        city: "Dordrecht",
        role: "importer_distributor",
        imports: "We import desiccated coconut for the bakery and confectionery industry.",
        register: true,
      },
      {
        name: "Contoh Noten en Kokos B.V.",
        city: "Breda",
        role: "wholesaler",
        imports: "We supply nuts and coconut products from Indonesia and Sri Lanka.",
        indonesia: true,
        contact: "form",
      },
      {
        name: "Contoh Bakkerij Grondstoffen B.V.",
        city: "Zwolle",
        role: "manufacturer_user",
        sells: "We mix coconut, nuts and seeds for bakeries.",
        fair: true,
      },
    ],
    SA: [
      {
        name: "Contoh Sweets Factory Co.",
        city: "Jeddah",
        role: "manufacturer_user",
        imports: "We import desiccated coconut for traditional sweets.",
      },
      {
        name: "Contoh Food Import Co.",
        city: "Dammam",
        role: "importer_distributor",
        sells: "We stock coconut products from Indonesia and Sri Lanka.",
        fair: true,
        register: true,
        indonesia: true,
      },
    ],
  },
};

// ---------- Skor dan risiko ----------
// Dihitung dari fakta di atas dengan rumus SPEC.md bagian 7.3, 11, dan 12, supaya contohnya masuk akal.
// Yang asli nanti di src/server/research/scoring.
const MATCH_POINTS = { exact: 20, other_form: 14, same_hs6: 10, related: 5 };
const ROLE_POINTS = {
  importer_distributor: 15,
  wholesaler: 13,
  manufacturer_user: 13,
  retailer: 5,
  horeca: 5,
  agent_broker: 5,
  unknown: 2,
};
const CONTACT_POINTS = { email: 10, form: 6, free: 2, none: 0 };
const FETCHED_AT = "2026-12-28T03:00:00Z";

type Evidence = CompanyDetail["evidence"][number];
type RiskCheck = CompanyDetail["riskChecks"][number];

const SAFE: Record<RiskCheck["code"], string> = {
  sanctions_name: "Namanya tidak mirip dengan yang ada di daftar sanksi.",
  registry_status: "Masih terdaftar di registri perusahaan.",
  domain_age: "Domain situsnya berumur lebih dari dua tahun.",
  email_domain: "Domain emailnya sama dengan domain situsnya.",
  site_health: "Situsnya memakai HTTPS dan ada isinya.",
  address_consistency: "Negara di situsnya sama dengan di registri.",
  identity_conflict: "Kontaknya tidak dipakai perusahaan lain.",
};
const FLAGS: Record<NonNullable<Row["risk"]>, Partial<Record<RiskCheck["code"], [severity: number, detail: string]>>> = {
  young: { domain_age: [1, "Domain situsnya baru berumur 14 bulan."] },
  check: {
    domain_age: [2, "Domain situsnya baru berumur 4 bulan."],
    email_domain: [1, "Memakai email gratisan, bukan domain sendiri."],
  },
  lookalike: { email_domain: [3, "Domain emailnya mirip dengan situsnya, tetapi beda satu huruf."] },
  thin: {},
  // Ditahan: tidak pernah tampil ke eksportir, jadi tidak ada di ROWS. Hanya dipakai di layar kurasi.
  sanctioned: { sanctions_name: [5, "Namanya persis sama dengan satu badan usaha di daftar sanksi."] },
};

function riskChecks({ risk }: Row, official: boolean): RiskCheck[] {
  return (Object.keys(SAFE) as RiskCheck["code"][]).map((code) => {
    const flag = risk && FLAGS[risk][code];
    if (flag) return { code, result: "flag", severity: flag[0], detail: flag[1], sourceUrl: null };
    // Perusahaan tanpa situs hanya bisa diperiksa namanya dan registrinya.
    const unknown =
      (risk === "thin" && code !== "sanctions_name" && code !== "registry_status") ||
      (!official && code === "registry_status");
    return {
      code,
      result: unknown ? "unknown" : "ok",
      severity: 0,
      detail: unknown ? "Belum bisa diperiksa." : SAFE[code],
      sourceUrl: null,
    };
  });
}

export function riskLevel(checks: RiskCheck[]): CompanyDetail["riskLevel"] {
  const total = checks.reduce((sum, check) => sum + check.severity, 0);
  if (checks.some((check) => check.severity === 5)) return "blocked";
  if (total >= 4 || checks.some((check) => check.severity >= 3)) return "high";
  if (total >= 2) return "medium";
  return checks.filter((check) => check.result !== "unknown").length >= 4 ? "low" : "unknown";
}

const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

/** `index` menentukan id-nya, jadi harus berbeda untuk setiap perusahaan. */
export function build(row: Row, hs6: Hs6, country: Country, index: number): Prospect {
  const domain = `${row.name
    .normalize("NFD")
    .toLowerCase()
    .replace(/\p{M}| (ltd|b\.v\.|co\.)$/gu, "")
    .replace(/[^a-z]+/g, "-")}.example`;
  const site = `https://${domain}/`;
  const contact = row.contact ?? "email";
  const match = row.match ?? "exact";
  const recorded = MONTHS.filter((_, i) => row.months?.[i] === "1");

  // Bukti terkuat ditulis lebih dulu, bersama poin dasarnya.
  const proofs: { points: number; evidence: Omit<Evidence, "id" | "fetchedAt"> }[] = [];
  if (recorded.length > 0) {
    const last = recorded[recorded.length - 1];
    const { year, month } = splitMonth(last);
    const times = recorded.length >= 3 ? `${recorded.length} bulan berbeda` : `${recorded.length} bulan`;
    proofs.push({
      points: recorded.length >= 3 ? 40 : 32,
      evidence: {
        type: "customs_record",
        url: "https://bea-cukai.example/",
        sourceName: "Catatan bea cukai Inggris",
        summary: `Mengimpor kode ${formatHs(hs6)} di ${times}, terakhir ${monthLong(last)}`,
        quote: null,
        observedOn: `${year}-${String(month).padStart(2, "0")}-01`,
      },
    });
  }
  if (row.imports) {
    proofs.push({
      points: 28,
      evidence: {
        type: "own_site_import",
        url: site,
        sourceName: "Situs perusahaan",
        summary: "Situsnya menulis bahwa mereka mengimpor atau memasok produk ini",
        quote: row.imports,
        observedOn: null,
      },
    });
  }
  if (row.sells) {
    proofs.push({
      points: 15,
      evidence: {
        type: "own_site_product",
        url: site,
        sourceName: "Situs perusahaan",
        summary: "Situsnya menulis bahwa mereka menjual atau memakai produk ini",
        quote: row.sells,
        observedOn: null,
      },
    });
  }
  if (row.register) {
    proofs.push({
      points: 14,
      evidence: {
        type: "regulatory_register",
        url: "https://importir-pangan.example/",
        sourceName: "Daftar importir pangan",
        summary: "Terdaftar sebagai importir pangan",
        quote: null,
        observedOn: null,
      },
    });
  }
  if (row.fair) {
    proofs.push({
      points: 12,
      evidence: {
        type: "trade_show",
        url: "https://pameran.example/",
        sourceName: "Daftar peserta pameran",
        summary: "Menjadi peserta pameran dagang pada Mei 2026",
        quote: null,
        observedOn: "2026-05-12",
      },
    });
  }

  const scoreParts = {
    evidence: Math.min(40, proofs[0].points + 4 * Math.min(2, proofs.length - 1)),
    product: MATCH_POINTS[match],
    role: ROLE_POINTS[row.role],
    // Enam bulan sebelum riset (akhir Desember 2026) adalah Juni 2026.
    recency: recorded.some((month) => month >= 202606) ? 10 : 7,
    contact: CONTACT_POINTS[contact],
    indonesia: row.indonesia ? 5 : 0,
  };
  const checks = riskChecks(row, country === "GB");

  return {
    companyId: uuid(index * 10),
    name: row.name,
    domain: row.risk === "thin" ? null : domain,
    country,
    city: row.city,
    role: row.role,
    productMatch: match,
    matchScore: Object.values(scoreParts).reduce((sum, points) => sum + points, 0),
    riskLevel: riskLevel(checks),
    topEvidence: { type: proofs[0].evidence.type, summary: proofs[0].evidence.summary },
    evidenceCount: proofs.length,
    isSaved: false,
    scoreParts,
    evidence: proofs.map(({ evidence }, i) => ({ ...evidence, id: uuid(index * 10 + i + 1), fetchedAt: FETCHED_AT })),
    riskChecks: checks,
    contactEmail: contact === "email" ? `info@${domain}` : contact === "free" ? "contoh@email-gratis.example" : null,
    contactUrl: contact === "form" ? `${site}contact` : null,
    phone: null,
    hs6,
    buyer: ["Kepala pembelian", "Manajer pembelian", "Procurement"][index % 3],
    months: country === "GB" ? (row.months ?? "000000000000") : null,
  };
}

/** Semua contoh, dari skor tertinggi di tiap produk dan negara. */
export const PROSPECTS: readonly Prospect[] = (Object.keys(ROWS) as Hs6[])
  .flatMap((hs6) => COUNTRIES.flatMap(({ code }) => ROWS[hs6][code].map((row) => ({ row, hs6, code }))))
  .map(({ row, hs6, code }, index) => build(row, hs6, code, index))
  .sort((a, b) => b.matchScore - a.matchScore || b.scoreParts.evidence - a.scoreParts.evidence);

export const prospectById = (id: string) => PROSPECTS.find((prospect) => prospect.companyId === id)!;
export const prospectByName = (name: string) => PROSPECTS.find((prospect) => prospect.name === name)!;

// ---------- Kalimat pencarian ----------
/**
 * Pilihan terakhir di "Cari importir ... di ... yang ...". Syaratnya terpenuhi kalau ada bukti yang menunjukkannya.
 * Urutannya tetap, jadi pilihannya ikut saat negara diganti.
 */
type Condition = { label: string; shownBy: (evidence: Evidence, months: string) => boolean };

const ANY: Condition = { label: "buktinya cukup", shownBy: () => true };
const FROM_INDONESIA: Condition = {
  label: "menyebut asal Indonesia",
  shownBy: ({ quote }) => /Indonesia|Sumatra|Java|Sulawesi/.test(quote ?? ""),
};
const WITH_RECORDS: Condition[] = [
  ANY,
  {
    label: "rutin mengimpor",
    shownBy: ({ type }, months) => type === "customs_record" && months.replaceAll("0", "").length >= 3,
  },
  {
    label: "baru mulai mengimpor",
    // Catatan pertamanya baru ada mulai Agustus 2026.
    shownBy: ({ type }, months) => type === "customs_record" && months.indexOf("1") >= 9,
  },
  FROM_INDONESIA,
];
const WITHOUT_RECORDS: Condition[] = [
  ANY,
  { label: "mengaku mengimpor", shownBy: ({ type }) => type === "own_site_import" },
  { label: "ikut pameran di 2026", shownBy: ({ type }) => type === "trade_show" },
  FROM_INDONESIA,
];
export const conditionsOf = (country: Country) => (country === "GB" ? WITH_RECORDS : WITHOUT_RECORDS);

export type Search = { hs6: Hs6; country: Country; condition: number };

/** Bukti terkuat yang menjawab syaratnya. Belum tentu bukti terkuat perusahaan itu, misalnya untuk "ikut pameran". */
export function proofOf(prospect: Prospect, { country, condition }: Search): Evidence | undefined {
  const { shownBy } = conditionsOf(country)[condition];
  return prospect.evidence.find((evidence) => shownBy(evidence, prospect.months ?? ""));
}

export const findProspects = (search: Search): Prospect[] =>
  PROSPECTS.filter(
    (prospect) => prospect.hs6 === search.hs6 && prospect.country === search.country && proofOf(prospect, search),
  );

/** Produk contoh yang disebut di pertanyaan, atau null. */
export const recognize = (question: string): Hs6 | null =>
  DUMMY_PRODUCTS.find((product) => product.words.test(question))?.hs6 ?? null;
