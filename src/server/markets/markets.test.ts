import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { MarketRowSchema } from "@/lib/contract";
import * as comtrade from "@/server/sources/comtrade";
import { getMarkets } from "./index";
import { mirrorRatio, toMarketRow } from "./rows";

// "use cache" hanya berarti di dalam Next.js. Di sini fungsinya dijalankan apa adanya.
vi.mock("next/cache", () => ({ cacheLife: () => {}, cacheTag: () => {} }));

beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-12-31T05:00:00Z"), toFake: ["Date"] });
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

test("arang tempurung 2025, dari pasar terbesar", async () => {
  const { rows } = await getMarkets("440220");
  expect(rows.map((row) => [row.country, row.year, row.warnings])).toEqual([
    ["SA", 2025, ["mirror_gap"]],
    ["NL", 2025, ["mirror_gap"]],
    ["GB", 2025, []],
  ]);
  expect(rows[2]).toMatchObject({
    importsTotalUsd: 1_226_312.041,
    importsFromIdUsd: 1_065_907.394,
    exportsFromIdUsd: 1_888_630.264,
  });
  for (const row of rows) MarketRowSchema.parse(row);
});

// Angka 2024 dari SPEC.md bagian 3.4: ketiga negara berbeda lebih dari dua kali
test.each([
  ["GB", 580_703.838, 2_035_388.29, 3.5],
  ["SA", 6_123_940.647, 32_604_765.15, 5.3],
  ["NL", 517_320.498, 9_958_752.742, 19.3],
] as const)("selisih catatan 2024: %s", (country, importsFromIdUsd, exportsFromIdUsd, ratio) => {
  const row = toMarketRow({ country, importsTotalUsd: 1, importsFromIdUsd, exportsFromIdUsd }, 2024);
  expect(mirrorRatio(row)).toBeCloseTo(ratio, 1);
  expect(row.warnings).toContain("mirror_gap");
});

test("negara yang belum melapor memakai angka tahun sebelumnya", async () => {
  const values = (importsTotalUsd: number | null) => ({
    importsTotalUsd,
    importsFromIdUsd: importsTotalUsd,
    exportsFromIdUsd: 100,
  });
  vi.spyOn(comtrade, "fetchTradeValues").mockImplementation(async (_, year) => [
    { country: "GB", ...values(year === 2025 ? 300 : 200) },
    { country: "NL", ...values(year === 2025 ? null : 400) },
    { country: "SA", ...values(null) },
  ]);
  const { rows } = await getMarkets("440220");
  expect(rows.map((row) => [row.country, row.year, row.importsTotalUsd, row.warnings])).toEqual([
    ["NL", 2024, 400, ["mirror_gap"]],
    ["GB", 2025, 300, ["mirror_gap"]],
    ["SA", 2025, null, ["not_reported"]],
  ]);
});

test("sebelum Juli, memakai angka dua tahun ke belakang", async () => {
  vi.setSystemTime(new Date("2027-01-04T05:00:00Z"));
  expect((await getMarkets("440220")).rows[0].year).toBe(2025);
});
