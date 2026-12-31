import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  isStepCount,
  safeValidateUIMessages,
  streamText,
  toUIMessageStream,
} from "ai";
import { z } from "zod";
import { MAX_MESSAGE_LENGTH, MAX_MESSAGES, type ChatMessage } from "@/lib/chat";
import { explainError } from "@/server/ai/errors";
import { chatMode, chatSettings } from "@/server/ai/model";

export const maxDuration = 60;

/** Paling banyak lima kali memanggil alat untuk satu pesan, supaya biayanya terbatas. */
const MAX_STEPS = 6;

const BodySchema = z.object({ messages: z.array(z.unknown()).min(1).max(MAX_MESSAGES) });

const reject = (status: number, message: string) => new Response(message, { status });

// TODO B2: setelah ada login, panggil requireUser() dan catat pemakaian per user.
export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") return reject(403, "Permintaan dari situs lain ditolak.");

  const mode = chatMode();
  if (mode !== "rules" && process.env.NODE_ENV === "production" && process.env.CHAT_WITHOUT_LOGIN !== "true") {
    return reject(403, "Chat AI dimatikan di versi produksi sampai ada login, supaya kunci API tidak dipakai orang lain.");
  }

  const body = BodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return reject(400, `Obrolan ini sudah terlalu panjang. Mulai obrolan baru, paling banyak ${MAX_MESSAGES} pesan.`);
  const { model, tools, ...settings } = chatSettings(mode);
  const checked = await safeValidateUIMessages<ChatMessage>({ messages: body.data.messages });
  if (!checked.success) return reject(400, "Format pesan tidak dikenali. Muat ulang halaman, lalu coba lagi.");
  if (checked.data.some((message) => message.role === "user" && textLength(message) > MAX_MESSAGE_LENGTH)) {
    return reject(400, `Pesan paling panjang ${MAX_MESSAGE_LENGTH} huruf.`);
  }

  const result = streamText({
    ...settings,
    model,
    tools,
    messages: await convertToModelMessages(checked.data, { tools, ignoreIncompleteToolCalls: true }),
    stopWhen: isStepCount(MAX_STEPS),
    maxOutputTokens: 8_000, // termasuk proses berpikir AI yang tidak tampil
    maxRetries: 1,
    abortSignal: request.signal,
  });
  return createUIMessageStreamResponse({
    stream: toUIMessageStream<typeof tools, ChatMessage>({
      stream: result.stream,
      sendReasoning: false,
      onError(error) {
        console.error(error);
        return explainError(error);
      },
    }),
  });
}

const textLength = (message: ChatMessage) =>
  message.parts.reduce((sum, part) => sum + (part.type === "text" ? part.text.length : 0), 0);
