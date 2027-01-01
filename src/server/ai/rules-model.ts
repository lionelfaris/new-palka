import type { LanguageModelV4, LanguageModelV4Prompt, LanguageModelV4StreamPart } from "@ai-sdk/provider";
import type { InferUITools } from "ai";
import { PRODUCTS } from "@/lib/app";
import { formatUsd } from "@/lib/format";
import { productOf } from "@/lib/view";
import type { tools } from "./tools";

type ToolTypes = InferUITools<typeof tools>;
type ImporterOutput = ToolTypes["showImporters"]["output"];
type MarketOutput = ToolTypes["showMarkets"]["output"];

type Step =
  | { text: string }
  | { toolName: "showImporters"; input: ToolTypes["showImporters"]["input"] }
  | { toolName: "showMarkets"; input: ToolTypes["showMarkets"]["input"] };

/** Kata kunci untuk tiap produk. Urutannya penting: yang lebih khusus lebih dulu. */
const PRODUCT_KEYWORDS: [RegExp, string][] = [
  [/\b(briket|tempurung|batok|shisha)/, "440220"],
  [/\barang\b/, "440290"],
  [/\bkelapa parut|\bdesiccated/, "080111"],
  [/\b(sabut|serat kelapa|cocofib|abaka|rami\b)/, "530500"],
  [/\bminyak kelapa mentah|\bcrude coconut/, "151311"],
  [/\b(minyak kelapa|vco|virgin coconut)/, "151319"],
  [/\bkopi\b/, "090111"],
];
const NOT_A_TOWN = new Set("inggris uk belanda arab saudi luar sana mana pasar negara eropa indonesia dunia tabel".split(" "));
const list = new Intl.ListFormat("id-ID");

/**
 * Pengganti AI kalau belum ada kunci API. Ia hanya mencocokkan kata kunci, tetapi memakai alat dan alur yang sama
 * dengan AI sungguhan. Jadi tampilan dan test bisa dijalankan tanpa biaya.
 */
export function nextStep(prompt: LanguageModelV4Prompt): Step {
  const last = prompt.at(-1);
  if (last?.role === "tool") {
    const result = last.content.find((part) => part.type === "tool-result");
    if (result?.output.type !== "json") return { text: "Datanya belum bisa diambil. Tunggu sekitar satu menit, lalu coba lagi." };
    return {
      text:
        result.toolName === "showMarkets"
          ? describeMarkets(result.output.value as unknown as MarketOutput)
          : describeImporters(result.output.value as unknown as ImporterOutput),
    };
  }

  const text = last?.role === "user" ? textOf(last.content).toLowerCase() : "";
  const hs6 = PRODUCT_KEYWORDS.find(([pattern]) => pattern.test(text))?.[1] ?? previousCode(prompt);
  if (!hs6) {
    return {
      text: `Mode ini belum memakai AI, jadi baru mengenali ${PRODUCTS.length} produk: ${list.format(
        PRODUCTS.map((product) => product.inSentence),
      )}. Tulis salah satunya, atau aktifkan AI supaya bisa bertanya dengan bebas.`,
    };
  }

  const productName = productOf({ hs6, productName: "" }).inSentence;
  if (/\b(pasar|nilai|seberapa besar|belanda|arab|saudi)\b/.test(text)) {
    return { toolName: "showMarkets", input: { hs6, productName } };
  }
  const town = text.match(/\bdi (?:kota )?([a-z-]{3,})/)?.[1];
  return {
    toolName: "showImporters",
    input: {
      hs6,
      productName,
      onlyRegular: /\b(rutin|langganan|sering)\b/.test(text),
      ...(town && !NOT_A_TOWN.has(town) ? { search: town } : {}),
    },
  };
}

const textOf = (content: { type: string }[]) =>
  content.map((part) => ("text" in part && typeof part.text === "string" ? part.text : "")).join(" ");

/** Kode dari pertanyaan sebelumnya, untuk lanjutan seperti "yang rutin saja". */
function previousCode(prompt: LanguageModelV4Prompt): string | undefined {
  for (const message of prompt.toReversed()) {
    if (message.role !== "assistant") continue;
    for (const part of message.content.toReversed()) {
      if (part.type === "tool-call") return (part.input as { hs6?: string }).hs6;
    }
  }
}

function describeImporters({ view, code, total, shown, top }: ImporterOutput): string {
  const product = productOf(view).inSentence;
  if (total === 0) return `Belum ada catatan impor ${product} (${code}) di Inggris dalam setahun terakhir.`;
  const filters = [view.onlyRegular && "rutin", view.search && `cocok dengan kata “${view.search}”`]
    .filter(Boolean)
    .join(" dan ");
  if (shown === 0) return `Dari ${total} importir ${product}, tidak ada yang ${filters}.`;
  const names = list.format(top.slice(0, 3).map(({ name, months }) => `${name} (${months} bulan)`));
  return `Ada ${shown} importir ${product} (${code}) di Inggris${filters && ` yang ${filters}`}. Paling sering tercatat: ${names}. Bukti tiap perusahaan ada di tabel.`;
}

function describeMarkets({ view, code, countries }: MarketOutput): string {
  const reported = countries.filter((row) => row.importsTotalUsd !== null);
  if (reported.length === 0) return `Belum ada negara yang melaporkan impor ${productOf(view).inSentence} (${code}).`;
  const values = list.format(reported.map((row) => `${row.country} ${formatUsd(row.importsTotalUsd ?? 0)} (${row.year})`));
  return `Nilai impor ${productOf(view).inSentence} (${code}) dari semua negara: ${values}. Rinciannya, termasuk impor dari Indonesia, ada di sebelah.`;
}

const usage = {
  inputTokens: { total: 0, noCache: 0, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 0, text: 0, reasoning: 0 },
};

export const rulesModel: LanguageModelV4 = {
  specificationVersion: "v4",
  provider: "kairou",
  modelId: "rules",
  supportedUrls: {},
  doGenerate() {
    throw new Error("Mode tanpa AI hanya mendukung jawaban yang mengalir");
  },
  async doStream({ prompt, abortSignal }) {
    const step = nextStep(prompt);
    const stream = new ReadableStream<LanguageModelV4StreamPart>({
      async start(controller) {
        controller.enqueue({ type: "stream-start", warnings: [] });
        if ("text" in step) {
          controller.enqueue({ type: "text-start", id: "text" });
          for (const word of step.text.split(/(?<= )/)) {
            if (abortSignal?.aborted) break;
            controller.enqueue({ type: "text-delta", id: "text", delta: word });
            await new Promise((resolve) => setTimeout(resolve, 12));
          }
          controller.enqueue({ type: "text-end", id: "text" });
        } else {
          controller.enqueue({
            type: "tool-call",
            toolCallId: crypto.randomUUID(),
            toolName: step.toolName,
            input: JSON.stringify(step.input),
          });
        }
        const reason = "text" in step ? "stop" : "tool-calls";
        controller.enqueue({ type: "finish", finishReason: { unified: reason, raw: reason }, usage });
        controller.close();
      },
    });
    return { stream };
  },
};
