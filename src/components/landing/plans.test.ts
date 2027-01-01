import { expect, test } from "vitest";
import { FEATURES, PLANS, type FeatureValue } from "./plans";

const amount = (value: FeatureValue) => (value === "Tanpa batas" ? Infinity : Number(value));

test("paket yang lebih mahal tidak pernah memuat lebih sedikit", () => {
  for (let i = 1; i < PLANS.length; i++) {
    expect(PLANS[i].price, PLANS[i].name).toBeGreaterThan(PLANS[i - 1].price);
    expect(PLANS[i].searches, PLANS[i].name).toBeGreaterThan(PLANS[i - 1].searches);
    for (const { label, values } of FEATURES.flatMap(({ features }) => features)) {
      expect(amount(values[i]), `${label}, ${PLANS[i].name}`).toBeGreaterThanOrEqual(amount(values[i - 1]));
    }
  }
});
