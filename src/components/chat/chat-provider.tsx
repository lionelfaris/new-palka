"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useRouter } from "next/navigation";
import { createContext, use, useEffect, useEffectEvent, useRef, useState } from "react";
import type { ChatMessage } from "@/lib/chat";
import { takeQuestion } from "@/lib/handoff";
import { viewHref } from "@/lib/view";

type Session = {
  messages: ChatMessage[];
  /** true sejak pesan dikirim sampai jawabannya selesai. */
  busy: boolean;
  /** true kalau jawabannya belum mulai datang. */
  waiting: boolean;
  error: string | null;
  draft: string;
  setDraft: (text: string) => void;
  send: (text: string) => void;
  stop: () => void;
  retry: () => void;
  startOver: () => void;
  /** Panel yang tampil di layar kecil. Di layar lebar keduanya tampil. */
  pane: "chat" | "result";
  setPane: (pane: "chat" | "result") => void;
  /** Bertambah setiap kali AI menampilkan hasil baru. */
  resultCount: number;
};

const ChatContext = createContext<Session | null>(null);

export function useChatSession(): Session {
  const session = use(ChatContext);
  if (!session) throw new Error("useChatSession harus dipakai di dalam ChatProvider");
  return session;
}

const transport = new DefaultChatTransport<ChatMessage>({ api: "/api/chat" });

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [draft, setDraft] = useState("");
  const [pane, setPane] = useState<Session["pane"]>("chat");
  const chat = useChat<ChatMessage>({ transport });
  const results = shownResults(chat.messages);

  // Begitu AI selesai mengambil data, tampilkan hasilnya di panel sebelah.
  const followed = useRef(0);
  const latestHref = results.at(-1);
  useEffect(() => {
    if (results.length > followed.current && latestHref) router.push(latestHref, { scroll: false });
    followed.current = results.length;
  }, [results.length, latestHref, router]);

  // Pertanyaan yang ditulis di halaman depan memulai obrolan baru di sini.
  const askFromHome = useEffectEvent(() => {
    const question = takeQuestion();
    if (!question) return;
    chat.setMessages([]);
    void chat.sendMessage({ text: question });
  });
  useEffect(() => {
    // Ditunda sebentar: useChat menghentikan pesan saat React memasang ulang komponen di mode pengembangan.
    const timer = setTimeout(askFromHome);
    return () => clearTimeout(timer);
  }, []);

  const session: Session = {
    messages: chat.messages,
    busy: chat.status === "submitted" || chat.status === "streaming",
    waiting: chat.status === "submitted",
    error: chat.error ? chat.error.message : null,
    draft,
    setDraft,
    send(text) {
      setDraft("");
      setPane("chat");
      void chat.sendMessage({ text });
    },
    stop: () => void chat.stop(),
    retry: () => void chat.regenerate(),
    startOver() {
      void chat.stop();
      chat.clearError();
      chat.setMessages([]);
      setDraft("");
      setPane("chat");
      router.push("/dashboard");
    },
    pane,
    setPane,
    resultCount: results.length,
  };
  return <ChatContext value={session}>{children}</ChatContext>;
}

/** Alamat semua hasil yang sudah ditampilkan AI, dari yang pertama. */
function shownResults(messages: ChatMessage[]): string[] {
  return messages.flatMap((message) =>
    message.parts.flatMap((part) =>
      (part.type === "tool-showImporters" || part.type === "tool-showMarkets") && part.state === "output-available"
        ? [viewHref(part.output.view)]
        : [],
    ),
  );
}
