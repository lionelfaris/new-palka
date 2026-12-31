import { expect, test } from "vitest";
import { fetchTradeValues } from "@/server/sources/comtrade";
import { fetchCommodities, fetchImportRecords } from "@/server/sources/hmrc";

// Memanggil API sungguhan. Jalankan dengan pnpm check:api kalau dashboard tidak bisa mengambil data.

test("HMRC: importir arang tempurung Inggris, Januari sampai Oktober 2026", async () => {
  const records = await fetchImportRecords("440220", 202601);
  const importers = new Set(records.filter(({ month }) => month <= 202610).map(({ traderId }) => traderId));
  console.log(`HMRC: ${importers.size} importir unik. Pada 31 Desember 2026 jumlahnya 33.`);
  // HMRC bisa merevisi data lama, jadi jumlahnya boleh sedikit berubah.
  expect(importers.size).toBeGreaterThanOrEqual(30);
});

test("HMRC: kode HS untuk kata charcoal", async () => {
  const commodities = await fetchCommodities(["charcoal"]);
  expect(commodities.map(({ hs6 }) => hs6)).toContain("440220");
});

test("UN Comtrade: angka arang tempurung 2025 untuk tiga negara pilot", async () => {
  const values = await fetchTradeValues("440220", 2025);
  console.table(values);
  for (const value of values) {
    expect(value.importsTotalUsd).toBeGreaterThan(0);
    expect(value.exportsFromIdUsd).toBeGreaterThan(0);
  }
});
