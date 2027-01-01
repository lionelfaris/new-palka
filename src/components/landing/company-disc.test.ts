import { expect, test } from "vitest";
import { COUNTS } from "@/components/dummy/data";
import { discRadius } from "./company-disc";

test("cakram terbesar masih muat di tempatnya, dan luasnya mengikuti jumlah perusahaan", () => {
  for (const { checked, matched } of Object.values(COUNTS).flatMap((countries) => Object.values(countries))) {
    for (const count of matched) expect(discRadius({ checked, matched: count })).toBeLessThanOrEqual(1);
  }
  const area = (checked: number) => discRadius({ checked, matched: 0 }) ** 2;
  expect((area(2000) - area(1000)) / (area(1000) - area(500))).toBeCloseTo(2);
});
