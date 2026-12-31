import { afterEach, expect, test, vi } from "vitest";
import { POST } from "./route";

vi.mock("next/cache", () => ({ cacheLife: () => {}, cacheTag: () => {} }));
afterEach(() => vi.unstubAllEnvs());

const message = (text: string) => ({ id: "1", role: "user", parts: [{ type: "text", text }] });
const post = (messages: unknown, headers: Record<string, string> = {}) =>
  POST(new Request("http://localhost/api/chat", { method: "POST", headers, body: JSON.stringify({ messages }) }));

test("menjawab dengan aliran pesan", async () => {
  const response = await post([message("importir arang tempurung")]);
  expect(response.status).toBe(200);
  const stream = await response.text();
  expect(stream).toContain('"type":"tool-output-available"');
  expect(stream).toContain('"finishReason":"stop"');
});

test("menolak isi yang salah, terlalu panjang, atau dari situs lain", async () => {
  expect((await post([])).status).toBe(400);
  expect((await post([{ role: "user" }])).status).toBe(400);
  expect((await post([message("a".repeat(1_001))])).status).toBe(400);
  expect((await post(Array(41).fill(message("a")))).status).toBe(400);
  expect((await post([message("arang")], { "sec-fetch-site": "cross-site" })).status).toBe(403);
});

test("di produksi, AI berbayar tidak bisa dipakai sebelum ada login", async () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("ANTHROPIC_API_KEY", "kunci-uji");
  const response = await post([message("arang")]);
  expect(response.status).toBe(403);
  expect(await response.text()).toContain("sampai ada login");
});
