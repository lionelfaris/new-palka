import { expect, test } from "vitest";
import type { Importer } from "@/server/importers/summarize";
import { filterImporters } from "./filter-importers";

const importer = (name: string, town: string | null, regular = false): Importer => ({
  id: 1,
  name,
  town,
  postcode: town && "ZZ1 1ZZ",
  months: [202610],
  regular,
  evidenceUrl: "https://contoh.example",
});
const importers = [
  importer("SATU LTD", "London", true),
  importer("DUA LTD", "Greater London"),
  importer("TIGA LTD", "Co.Londonderry", true),
  importer("LONDON EMPAT LTD", "Leeds"),
  importer("LIMA LTD", "Stoke-On-Trent"),
  importer("ENAM LTD", null),
];
const names = (search: string, onlyRegular = false) =>
  filterImporters(importers, { onlyRegular, search }).map(({ name }) => name.replace(" LTD", ""));

test("nama kota yang lengkap tidak ikut menampilkan kota lain yang mirip", () => {
  expect(names("london")).toEqual(["SATU", "DUA", "LONDON EMPAT"]);
  expect(names(" London ", true)).toEqual(["SATU"]);
  expect(names("londonderry")).toEqual(["TIGA"]);
});

test("potongan kata tetap cocok selagi mengetik", () => {
  expect(names("lond")).toEqual(["SATU", "DUA", "TIGA", "LONDON EMPAT"]);
  expect(names("stoke-on")).toEqual(["LIMA"]);
  expect(names("stoke on trent")).toEqual(["LIMA"]);
});

test("tanpa kata pencarian semuanya tampil, dan kode pos juga bisa dicari", () => {
  expect(names("")).toHaveLength(6);
  expect(names("", true)).toEqual(["SATU", "TIGA"]);
  expect(names("zz1")).toHaveLength(5);
  expect(names("birmingham")).toEqual([]);
});
