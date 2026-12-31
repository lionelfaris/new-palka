import { expect, test } from "vitest";
import { addMonths, formatDateTime, formatHs, formatUsd, monthLong } from "./format";

test("menambah dan mengurangi bulan melewati pergantian tahun", () => {
  expect(addMonths(202610, -11)).toBe(202511);
  expect(addMonths(202612, 1)).toBe(202701);
  expect(addMonths(202612, -18)).toBe(202506);
  expect(addMonths(202601, 0)).toBe(202601);
});

test("nilai dolar memakai satuan Indonesia", () => {
  expect(formatUsd(40_171_452.395)).toBe("US$40,2 juta");
  expect(formatUsd(1_205_851_897)).toBe("US$1,2 miliar");
  expect(formatUsd(896_476.644)).toBe("US$896 ribu");
  expect(formatUsd(999_700)).toBe("US$1 juta");
  expect(formatUsd(0)).toBe("US$0");
});

test("kode HS, bulan, dan waktu", () => {
  expect(formatHs("080111")).toBe("0801.11");
  expect(monthLong(202511)).toBe("November 2025");
  expect(formatDateTime("2026-12-31T05:34:00Z")).toBe("31 Desember 2026 pukul 12.34 WIB");
});
