import type { InferUITools, UIDataTypes, UIMessage } from "ai";
import type { tools } from "@/server/ai/tools";

/** claude dan gemini memakai AI sungguhan. rules hanya mengenali kata kunci, untuk mencoba tanpa kunci API. */
export type ChatMode = "claude" | "gemini" | "rules";

export type ChatTools = InferUITools<typeof tools> & {
  web_search: { input: { query: string }; output: unknown };
};
export type ChatMessage = UIMessage<unknown, UIDataTypes, ChatTools>;

export const MAX_MESSAGE_LENGTH = 1_000;
export const MAX_MESSAGES = 40;
