import { anthropic, type AnthropicLanguageModelOptions } from "@ai-sdk/anthropic";
import { google, type GoogleLanguageModelOptions } from "@ai-sdk/google";
import type { ChatMode } from "@/lib/chat";
import { instructions } from "./instructions";
import { rulesModel } from "./rules-model";
import { tools } from "./tools";

/** Batas pencarian web untuk satu pesan. Tiap pencarian berbayar sekitar satu sen dolar. */
const MAX_WEB_SEARCHES = 3;

/** Seberapa jauh AI berpikir sebelum menjawab. Tiap penyedia hanya membaca bagiannya sendiri. */
const providerOptions = {
  anthropic: { effort: "medium" } satisfies AnthropicLanguageModelOptions,
  // Bawaannya "minimal". Google menyarankan "medium" supaya AI tidak berhenti sebelum selesai memakai alat.
  google: { thinkingConfig: { thinkingLevel: "medium" } } satisfies GoogleLanguageModelOptions,
};

/** AI yang dipakai mengikuti kunci yang tersedia di .env.local. Claude didahulukan. */
export function chatMode(): ChatMode {
  if (process.env.ANTHROPIC_API_KEY) return "claude";
  if (process.env.GOOGLE_GENERATIVE_AI_API_KEY) return "gemini";
  return "rules";
}

export function chatSettings(mode: ChatMode) {
  if (mode === "claude") {
    return {
      model: anthropic(process.env.LLM_MODEL_FAST || "claude-haiku-5-5"),
      instructions: instructions({ webSearch: true }),
      tools: { ...tools, web_search: anthropic.tools.webSearch_20250305({ maxUses: MAX_WEB_SEARCHES }) },
      providerOptions,
    };
  }
  return {
    model: mode === "gemini" ? google(process.env.GEMINI_MODEL || "gemini-3.5-flash-lite") : rulesModel,
    instructions: instructions({ webSearch: false }),
    tools,
    providerOptions,
  };
}
