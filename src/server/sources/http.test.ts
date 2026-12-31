import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { fetchJson } from "./http";

const reply = (status: number, body: unknown = {}) => new Response(JSON.stringify(body), { status });
const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubEnv("DATA_SOURCE", "live");
  vi.stubGlobal("fetch", fetchMock);
  vi.useFakeTimers();
  fetchMock.mockReset();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

test("menunggu lalu mengulang kalau permintaan dibatasi (429)", async () => {
  fetchMock.mockResolvedValueOnce(reply(429)).mockResolvedValueOnce(reply(200, { data: 1 }));
  const result = fetchJson("https://contoh.example/data");
  await vi.advanceTimersByTimeAsync(3_900);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(200);
  await expect(result).resolves.toEqual({ data: 1 });
});

test("menyerah setelah tiga kali, dan menyebut penyebabnya", async () => {
  fetchMock.mockImplementation(async () => reply(503));
  const result = expect(fetchJson("https://contoh.example/data")).rejects.toThrow("contoh.example (status 503)");
  await vi.runAllTimersAsync();
  await result;
  expect(fetchMock).toHaveBeenCalledTimes(3);
});

test("tidak mengulang permintaan yang memang salah", async () => {
  fetchMock.mockImplementation(async () => reply(400));
  await expect(fetchJson("https://contoh.example/data")).rejects.toThrow("status 400");
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test("memberi jeda antarpermintaan ke Comtrade", async () => {
  fetchMock.mockImplementation(async () => reply(200));
  const all = Promise.all([1, 2, 3].map((n) => fetchJson(`https://comtradeapi.un.org/${n}`)));
  await vi.advanceTimersByTimeAsync(0);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(3_500);
  expect(fetchMock).toHaveBeenCalledTimes(2);
  await vi.advanceTimersByTimeAsync(3_500);
  await all;
  expect(fetchMock).toHaveBeenCalledTimes(3);
});
