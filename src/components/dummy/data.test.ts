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
      const counts = conditionsOf(country).map(
        (_, condition) => findProspects({ hs6, country, condition }).length,
      );
      expect(Math.min(...counts), `${hs6} ${country} ${counts}`).toBeGreaterThan(0);
      expect(counts[0]).toBeLessThan(COUNTS[hs6][country].matched);
    }
  }
});

test("produk dikenali dari pertanyaan bebas", () => {
  expect(recognize("Siapa importir briket arang tempurung kelapa di Inggris?")).toBe("440220");
  expect(recognize("Kopi robusta Lampung")).toBe("090111");
  expect(recognize("desiccated coconut")).toBe("080111");
  expect(recognize("rotan")).toBeNull();
});
