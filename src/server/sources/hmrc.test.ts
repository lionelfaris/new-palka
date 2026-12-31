import { expect, test } from "vitest";
import { fetchImportRecords, hmrcTraderUrl, importRecordsUrl } from "./hmrc";

test("permintaan mencakup semua kode 8 digit di bawah satu HS6, dengan spasi sebagai %20", () => {
  const url = importRecordsUrl("090111", 202506);
  expect(url).toBe(
    "https://api.uktradeinfo.com/Import?$filter=CommodityId%20ge%209011100%20and%20CommodityId%20le%209011199%20and%20MonthId%20ge%20202506&$expand=Trader",
  );
});

test("membaca satu baris per importir per bulan, dan membuang baris alamat yang kosong", async () => {
  const records = await fetchImportRecords("440220", 202511);
  expect(records).toHaveLength(81);
  expect(records.find((record) => record.traderId === 1029286)).toEqual({
    traderId: 1029286,
    month: 202609,
    name: "FAST PACK DISTRIBUTION LTD",
    address: ["115 BIRCHWOOD HILL, LEEDS"],
    postcode: "LS17 8NT",
  });
});

// Dicocokkan dengan tautan yang dibuat situs HMRC sendiri
test.each([
  ["PEACE VALLEY LIMITED", 81925, "peace-valley-limited-81925"],
  ["OUTBACK INTERNATIONAL (UK) LTD", 169893, "outback-international-uk-ltd-169893"],
  ["SM & LM LIMITED", 1029438, "sm-lm-limited-1029438"],
  ["O'BRIEN MORAN AND COMPANY LI MITED", 472932, "o-brien-moran-and-company-li-mited-472932"],
])("tautan importir %s", (name, id, slug) => {
  expect(hmrcTraderUrl(name, id)).toBe(`https://www.uktradeinfo.com/traders/${slug}`);
});
