import { APICallError, isStepCount, streamText, type ModelMessage } from "ai";
import { expect, test, vi } from "vitest";
import { explainError } from "./errors";
import { rulesModel } from "./rules-model";
import { tools } from "./tools";

// "use cache" hanya berarti di dalam Next.js. Di sini fungsinya dijalankan apa adanya.
vi.mock("next/cache", () => ({ cacheLife: () => {}, cacheTag: () => {} }));

/** Menjalankan obrolan lewat alur yang sama dengan aplikasi, tetapi dengan mode tanpa AI dan data contoh. */
async function ask(text: string, history: ModelMessage[] = []) {
  const messages: ModelMessage[] = [...history, { role: "user", content: text }];
  const result = streamText({ model: rulesModel, tools, messages, stopWhen: isStepCount(6) });
  const answer = await result.text;
  const steps = await result.steps;
  return {
    answer,
    calls: steps.flatMap((step) => step.toolCalls.map(({ toolName, input }) => ({ toolName, input }))),
    outputs: steps.flatMap((step) => step.toolResults.map(({ output }) => output)),
    history: [...messages, ...(await result.responseMessages)],
  };
}

test("pertanyaan pertama menampilkan importir, lanjutannya menyaring hasil yang sama", async () => {
  const first = await ask("Siapa importir briket arang tempurung di Inggris?");
  expect(first.calls).toEqual([
    { toolName: "showImporters", input: { hs6: "440220", productName: "arang tempurung", onlyRegular: false } },
  ]);
  expect(first.outputs[0]).toMatchObject({ code: "4402.20", total: 35, regular: 6, shown: 35, hiddenPersons: 2 });
  expect(first.answer).toContain("Ada 35 importir arang tempurung (4402.20) di Inggris");

  const second = await ask("yang rutin saja, di London", first.history);
  expect(second.calls[0].input).toMatchObject({ hs6: "440220", onlyRegular: true, search: "london" });
  expect(second.outputs[0]).toMatchObject({ shown: 2, top: [{ name: "MOPIFY LTD" }, { name: "XQUISITE SMOKE LTD" }] });
  expect(second.answer).toContain("di Inggris yang rutin dan cocok dengan kata “london”.");
});

test("nama perorangan tidak pernah sampai ke AI", async () => {
  const { outputs } = await ask("arang tempurung");
  expect(JSON.stringify(outputs)).not.toContain("JOHN EXAMPLE");
});

test("pertanyaan soal pasar membuka nilai pasar", async () => {
  const { calls, answer } = await ask("Seberapa besar pasar arang tempurung di Belanda?");
  expect(calls[0].toolName).toBe("showMarkets");
  expect(answer).toContain("Arab Saudi US$12,7 juta (2025), Belanda US$6,3 juta (2025), dan Inggris US$1,2 juta (2025)");
});

test.each(["Saya jual keramik", "Barang apa yang laku sekarang?"])("produk yang tidak dikenal: %s", async (text) => {
  const { calls, answer } = await ask(text);
  expect(calls).toEqual([]);
  expect(answer).toContain("belum memakai AI");
});

test("data yang gagal diambil dijelaskan, bukan dikarang", async () => {
  // Data contoh hanya ada untuk arang tempurung, jadi kopi pasti gagal.
  expect((await ask("importir kopi")).answer).toContain("Datanya belum bisa diambil");
});

test.each([
  [401, "invalid x-api-key", "", "Kunci API ditolak"],
  [400, "API key not valid. Please pass a valid API key.", "", "Kunci API ditolak"], // Gemini
  [400, "Your credit balance is too low", "", "Saldo API habis"],
  [400, "web search is not enabled", "", "Permintaan ke AI ditolak"],
  [404, "model not found", "", "Model AI-nya tidak ditemukan"],
  [429, "rate limit", "", "Batas pemakaian AI tercapai"],
  [429, "quota", '"quotaId": "GenerateRequestsPerDayPerProjectPerModel-FreeTier"', "Jatah AI untuk hari ini habis"],
  [529, "overloaded", "", "AI sedang tidak bisa menjawab"],
])("galat %i dari penyedia AI: %s", (statusCode, message, responseBody, expected) => {
  const error = new APICallError({ message, statusCode, responseBody, url: "https://contoh.example", requestBodyValues: {} });
  expect(explainError(error)).toContain(expected);
});
