import { expect, test } from "vitest";
import { fetchCommodities } from "@/server/sources/hmrc";
import { rankCandidates } from "./rank";

const codes = async (...keywords: string[]) =>
  rankCandidates(await fetchCommodities(keywords), keywords).map(({ hs6 }) => hs6);

test("arang tempurung ada di urutan pertama", async () => {
  expect((await codes("charcoal", "shell"))[0]).toBe("440220");
});

test("kode lama 4402.00 dibuang karena posnya sudah dipecah", async () => {
  expect(await codes("charcoal")).toEqual(["440220", "440290", "440210", "960990"]);
});

test("kata yang hanya ada di dalam pengecualian tidak dihitung", async () => {
  // 4401.39 berbunyi "... (excl. pellets and briquettes)", dan 4401.30 kode lama
  expect(await codes("briquette")).toEqual(["270120", "440132"]);
});

test("keranjang rotan: 4602.12 di atas, kode lama 4602.10 dibuang", () => {
  const rows = [
    { hs6: "460210", description: "Basketwork and other articles, made directly to shape from plaiting materials" },
    { hs6: "460212", description: "Basketwork and other articles, made directly to shape from rattan plaiting materials" },
    { hs6: "460219", description: "Basketwork and other articles, of vegetable plaiting materials (excl. of bamboo and rattan)" },
    { hs6: "940153", description: "Seats of rattan" },
  ];
  expect(rankCandidates(rows, ["rattan", "basket"]).map(({ hs6 }) => hs6)).toEqual(["460212", "460219", "940153"]);
});

test("tidak ada yang cocok", async () => {
  expect(await codes("rattan")).toEqual([]);
});
