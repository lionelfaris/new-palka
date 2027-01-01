import { afterEach, expect, test, vi } from "vitest";
import { summarizeImporters } from "@/server/importers/summarize";
import { fetchImportRecords } from "@/server/sources/hmrc";
import { SAMPLE } from "./sample";

afterEach(() => vi.unstubAllEnvs());

test("contoh di halaman depan sama dengan catatan HMRC yang disimpan", async () => {
  vi.stubEnv("DATA_SOURCE", "sample");
  const { window, importers } = summarizeImporters(await fetchImportRecords("440220", 202501));
  expect({
    product: "arang tempurung",
    total: importers.length,
    regular: importers.filter((importer) => importer.regular).length,
    from: window[0],
    rows: importers.slice(0, SAMPLE.rows.length).map(({ name, town, postcode, months }) => ({
      name,
      place: `${town}, ${postcode}`,
      months: window.map((month) => (months.includes(month) ? "1" : "0")).join(""),
    })),
  }).toEqual(SAMPLE);
});
