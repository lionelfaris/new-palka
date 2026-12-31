import { isSampleMode, readSample } from "./samples";

const MAX_ATTEMPTS = 3;
const TIMEOUT_MS = 12_000;

/** Jeda minimal antarpermintaan. Comtrade tanpa kunci menolak dua permintaan yang beruntun. */
const MIN_INTERVAL_MS: Record<string, number> = { "comtradeapi.un.org": 3_500 };
const nextSlot = new Map<string, number>();

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function waitForTurn(host: string) {
  const interval = MIN_INTERVAL_MS[host];
  if (!interval) return;
  const now = Date.now();
  const slot = Math.max(now, nextSlot.get(host) ?? 0);
  nextSlot.set(host, slot + interval);
  await wait(slot - now);
}

/** Mengambil JSON dari sumber resmi. Mengulang kalau server sibuk atau membatasi permintaan (429). */
export async function fetchJson(url: string): Promise<unknown> {
  if (isSampleMode()) return readSample(url);

  const { host } = new URL(url);
  let problem = "";
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let pauseMs = attempt * 1_000;
    try {
      await waitForTurn(host);
      const response = await fetch(url, {
        headers: { accept: "application/json" },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (response.ok) return await response.json();

      problem = `status ${response.status}`;
      if (response.status !== 429 && response.status < 500) break;
      if (response.status === 429) {
        const seconds = Number(response.headers.get("retry-after")) || 4;
        pauseMs = Math.min(seconds, 30) * 1_000;
      }
    } catch (error) {
      problem = describe(error);
    }
    if (attempt < MAX_ATTEMPTS) await wait(pauseMs);
  }
  throw new Error(`Gagal mengambil data dari ${host} (${problem})`);
}

/** fetch menyimpan penyebab sebenarnya, misalnya ENOTFOUND, di dalam error.cause. */
function describe(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  const cause = error.cause as { code?: string; message?: string } | undefined;
  return [error.message, cause?.code ?? cause?.message].filter(Boolean).join(": ");
}
