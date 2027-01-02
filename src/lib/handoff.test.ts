import { expect, test } from "vitest";
import { leaveQuestion, takeQuestion } from "./handoff";

test("pertanyaan dari halaman depan hanya terkirim sekali", () => {
  expect(takeQuestion()).toBeNull();
  leaveQuestion("briket arang");
  expect(takeQuestion()).toBe("briket arang");
  expect(takeQuestion()).toBeNull();
});
