"use client";

import { useEffect, useRef } from "react";
import type { ChatMode } from "@/lib/chat";
import { useChatSession } from "./chat-provider";
import { Composer } from "./composer";
import { Message, Step } from "./message";
import { ModeNote } from "./mode-note";

/** Sejauh ini dari bawah masih dianggap mengikuti jawaban terbaru. */
const FOLLOW_DISTANCE_PX = 120;

export function ChatPanel({ mode }: { mode: ChatMode }) {
  const { messages, waiting, error, retry, pane } = useChatSession();
  const log = useRef<HTMLDivElement>(null);
  const following = useRef(true);

  // Ikuti jawaban yang masuk, kecuali user sedang menggulir ke atas.
  useEffect(() => {
    if (following.current && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, waiting, error, pane]);

  return (
    <section
      aria-label="Obrolan"
      className={`flex min-h-0 flex-col bg-water ${pane === "result" ? "max-lg:hidden" : ""}`}
    >
      <div
        ref={log}
        role="log"
        tabIndex={0}
        aria-label="Isi obrolan"
        className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6"
        onScroll={({ currentTarget: box }) => {
          following.current = box.scrollHeight - box.scrollTop - box.clientHeight < FOLLOW_DISTANCE_PX;
        }}
      >
        {messages.length === 0 && <p>Tanyakan apa saja soal data di tabel, atau tulis produk lain.</p>}
        {messages.map((message) => (
          <Message key={message.id} message={message} />
        ))}
        {waiting && (
          <div className="mt-4">
            <Step running="Membaca pertanyaanmu" />
          </div>
        )}
        {error && (
          <div role="alert" className="mt-4 border-l-4 border-caution pl-3">
            <p>{error}</p>
            <button type="button" className="mt-1 font-medium underline underline-offset-3" onClick={retry}>
              Coba lagi
            </button>
          </div>
        )}
      </div>
      <div className="border-t border-rule px-4 py-4 sm:px-6">
        <Composer placeholder="Tanya lagi, misalnya: yang rutin saja" submitLabel="Kirim" />
        <ModeNote mode={mode} />
      </div>
    </section>
  );
}
