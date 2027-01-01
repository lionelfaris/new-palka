import { expect, test } from "vitest";
import { CompanyDetailSchema } from "@/lib/contract";
import {
  conditionsOf,
  COUNTRIES,
  COUNTS,
  DUMMY_PRODUCTS,
  findProspects,
  PROSPECTS,
  prospectByName,
  proofOf,
  recognize,
  riskLevel,
} from "./data";

test("semua contoh sesuai kontrak dan jelas fiktif", () => {
  for (const prospect of PROSPECTS) {
    expect(CompanyDetailSchema.safeParse(prospect).error, prospect.name).toBeUndefined();
    expect(prospect.name).toMatch(/^Contoh /);
    // Domain .example tidak akan pernah menjadi situs atau alamat email sungguhan.
    expect(prospect.contactEmail ?? "x.example", prospect.name).toMatch(/\.example$/);
    for (const { url } of prospect.evidence) expect(new URL(url).hostname).toMatch(/\.example$/);
  }
  expect(new Set(PROSPECTS.flatMap((p) => [p.companyId, ...p.evidence.map((e) => e.id)])).size).toBe(
    PROSPECTS.length + PROSPECTS.reduce((sum, p) => sum + p.evidence.length, 0),
  );
  expect(new Set(PROSPECTS.map((p) => p.name)).size).toBe(PROSPECTS.length);
});

test("skor mengikuti kasus uji SPEC bagian 11", () => {
  // Kasus A dan C: bukti 40 + 20 + 15 + 10 + 10 = 95, dan 32 + 10 + 2 + 10 = 54.
  expect(prospectByName("Contoh Charcoal Ltd")).toMatchObject({ matchScore: 95, riskLevel: "low" });
  expect(prospectByName("Contoh General Trading Ltd")).toMatchObject({ matchScore: 54, riskLevel: "unknown" });
  for (const prospect of PROSPECTS) {
    expect(prospect.matchScore, prospect.name).toBe(
      Object.values(prospect.scoreParts).reduce((sum, points) => sum + points, 0),
    );
    // Di bawah 45 tidak boleh tampil.
    expect(prospect.matchScore, prospect.name).toBeGreaterThanOrEqual(45);
  }
});

test("risiko mengikuti aturan SPEC bagian 12 dan terpisah dari skor", () => {
  const checks = (...severities: (number | null)[]) =>
    severities.map((severity) => ({
      code: "site_health" as const,
      result: severity === null ? ("unknown" as const) : severity === 0 ? ("ok" as const) : ("flag" as const),
      severity: severity ?? 0,
      detail: "",
      sourceUrl: null,
    }));
  expect(riskLevel(checks(0, 0, 0, 0, 0))).toBe("low");
  expect(riskLevel(checks(0, 0, null, null, null, 1))).toBe("unknown");
  expect(riskLevel(checks(0, 0, 2))).toBe("medium");
  expect(riskLevel(checks(0, 0, 0, 3))).toBe("high");
  expect(riskLevel(checks(2, 1, 1))).toBe("high");
  expect(riskLevel(checks(0, 0, 0, 0, 5))).toBe("blocked");
  // Skornya bagus, tetapi tetap harus dicek dulu.
  expect(prospectByName("Contoh Import Export Ltd")).toMatchObject({ matchScore: 75, riskLevel: "high" });
});

test("setiap pilihan di kalimat pencarian ada hasilnya", () => {
  for (const { hs6 } of DUMMY_PRODUCTS) {
    for (const { code: country } of COUNTRIES) {
      const { checked, matched } = COUNTS[hs6][country];
      expect(conditionsOf(country)).toHaveLength(matched.length);
      expect(matched[0]).toBeLessThan(checked);
      for (const [condition, count] of matched.entries()) {
        const found = findProspects({ hs6, country, condition });
        const examples = found.length;
        expect(examples, `${hs6} ${country} ${condition}`).toBeGreaterThan(0);
        // Yang pertama ditampilkan di halaman depan sebagai yang paling cocok.
        expect(found[0].riskLevel, found[0].name).not.toBe("high");
        // Contohnya hanya sebagian, dan satu syarat tidak mungkin dipenuhi lebih banyak daripada semua yang cocok.
        expect(count).toBeGreaterThan(examples);
        expect(count).toBeLessThanOrEqual(matched[0]);
      }
    }
  }
});

test("bukti yang ditampilkan menjawab syarat yang dipilih", () => {
  const kolen = prospectByName("Contoh Kolen B.V.");
  const proof = (condition: number) => proofOf(kolen, { hs6: "440220", country: "NL", condition });
  expect(conditionsOf("NL").map(({ label }, i) => [label, proof(i)?.type])).toEqual([
    ["buktinya cukup", "own_site_import"],
    ["mengaku mengimpor", "own_site_import"],
    ["ikut pameran di 2026", "trade_show"],
    ["menyebut asal Indonesia", "own_site_import"],
  ]);
  // Poin "menyebut asal Indonesia" hanya untuk yang kutipannya memang menyebutnya.
  for (const prospect of PROSPECTS) {
    const named = proofOf(prospect, { hs6: prospect.hs6, country: prospect.country, condition: 3 });
    expect(named !== undefined, prospect.name).toBe(prospect.scoreParts.indonesia === 5);
  }
});

test("produk dikenali dari pertanyaan bebas", () => {
  expect(recognize("Siapa importir briket arang tempurung kelapa di Inggris?")).toBe("440220");
  expect(recognize("Kopi robusta Lampung")).toBe("090111");
  expect(recognize("desiccated coconut")).toBe("080111");
  expect(recognize("rotan")).toBeNull();
});
