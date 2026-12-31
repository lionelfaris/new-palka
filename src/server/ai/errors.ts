import { APICallError, RetryError } from "ai";

/** Pesan yang aman dan berguna untuk user. Rincian galatnya hanya masuk log server. */
export function explainError(error: unknown): string {
  const cause = RetryError.isInstance(error) ? error.lastError : error;
  if (!APICallError.isInstance(cause)) return "Datanya belum bisa diambil. Tunggu sekitar satu menit, lalu coba lagi.";

  const { statusCode: status = 500, message, responseBody = "" } = cause;
  if (/credit balance/i.test(message)) return "Saldo API habis. Isi ulang, lalu coba lagi.";
  // Google membalas 400, bukan 401, kalau kuncinya salah.
  if (status === 401 || status === 403 || /api key/i.test(message)) {
    return "Kunci API ditolak. Periksa isinya di .env.local, lalu jalankan ulang pnpm dev.";
  }
  if (status === 404) return "Model AI-nya tidak ditemukan. Periksa LLM_MODEL_FAST atau GEMINI_MODEL di .env.local.";
  if (status === 429) {
    return responseBody.includes("PerDay")
      ? "Jatah AI untuk hari ini habis. Coba lagi besok."
      : "Batas pemakaian AI tercapai. Tunggu sekitar satu menit, lalu coba lagi.";
  }
  if (status < 500) return "Permintaan ke AI ditolak. Penyebabnya tertulis di terminal tempat pnpm dev berjalan.";
  return "AI sedang tidak bisa menjawab. Coba lagi sebentar lagi.";
}
