import { expect, test } from "vitest";
import { fetchImportRecords, type ImportRecord } from "@/server/sources/hmrc";
import { summarizeImporters } from "./summarize";

test("arang tempurung: 37 importir, 2 di antaranya perorangan, 6 rutin", async () => {
  const summary = summarizeImporters(await fetchImportRecords("440220", 202511));

  expect(summary.window).toHaveLength(12);
  expect([summary.window[0], summary.window[11]]).toEqual([202511, 202610]);
  expect(summary.importers).toHaveLength(35);
  expect(summary.hiddenPersons).toBe(2);
  expect(summary.importers.filter((importer) => importer.regular).map((importer) => importer.name)).toEqual([
    "TG GENERAL TRADING LTD",
    "PEACE VALLEY LIMITED",
    "MOPIFY LTD",
    "320 LTD",
    "XQUISITE SMOKE LTD",
    "KHANSIA GROUP LTD",
  ]);
});

test("nama perorangan tidak pernah ikut keluar", async () => {
  const summary = summarizeImporters(await fetchImportRecords("440220", 202511));
  expect(JSON.stringify(summary)).not.toContain("JOHN EXAMPLE");
});

const record = (changes: Partial<ImportRecord>): ImportRecord => ({
  traderId: 1,
  month: 202610,
  name: "CONTOH CHARCOAL LTD",
  address: [],
  postcode: null,
  ...changes,
});

test("bulan yang sama dihitung sekali, dan bulan di luar 12 bulan terakhir diabaikan", () => {
  const { importers } = summarizeImporters([
    record({ month: 202610 }),
    record({ month: 202610 }), // kode 8 digit yang lain
    record({ month: 202511 }),
    record({ month: 202510 }), // terlalu lama
    record({ traderId: 2, month: 202510 }),
  ]);
  expect(importers).toHaveLength(1);
  expect(importers[0].months).toEqual([202511, 202610]);
  expect(importers[0].regular).toBe(false);
});

test("lokasi diambil dari baris alamat terakhir yang berupa nama tempat", () => {
  const locationOf = (address: string[], postcode: string | null) => {
    const { town, postcode: code } = summarizeImporters([record({ address, postcode })]).importers[0];
    return [town, code];
  };
  expect(locationOf(["UNIT 1", "CONTOH ROAD", "STOKE-ON-TRENT"], "ZZ1 1ZZ")).toEqual(["Stoke-On-Trent", "ZZ1 1ZZ"]);
  expect(locationOf(["115 EXAMPLE HILL, LEEDS"], "ZZ1 1ZZ")).toEqual(["Leeds", "ZZ1 1ZZ"]);
  expect(locationOf(["CONTOH ROAD", "COLERAINE", "CO.LONDONDERRY"], "ZZ1 1ZZ")).toEqual(["Co.Londonderry", "ZZ1 1ZZ"]);
  expect(locationOf(["61 EXAMPLE ROAD BRADFORD"], "ZZ1 1ZZ")).toEqual([null, "ZZ1 1ZZ"]);
  expect(locationOf([], null)).toEqual([null, null]);
  // Alamat kantor HMRC sendiri, bukan alamat perusahaannya
  expect(locationOf(["HM REVENUE AND CUSTOMS", "RUBY HOUSE", "ABERDEEN"], "AB10 1ZP")).toEqual([null, null]);
});

test("tanpa catatan sama sekali", () => {
  expect(summarizeImporters([])).toEqual({ window: [], importers: [], hiddenPersons: 0 });
});
