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
      className={`flex min-h-0 flex-1 flex-col ${pane === "result" ? "max-lg:hidden" : ""}`}
    >
      <div
        ref={log}
        role="log"
        tabIndex={0}
        aria-label="Isi obrolan"
        className="min-h-0 flex-1 overflow-y-auto px-4 py-3 -outline-offset-3 lg:px-6"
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
            <Step running="Membaca pertanyaan Anda" />
          </div>
        )}
        {error && (
          <div role="alert" className="mt-4 on-light rounded-card bg-coral-soft px-4 py-3 text-ink">
            <p>{error}</p>
            <button type="button" className="mt-1 font-bold underline underline-offset-3" onClick={retry}>
              Coba lagi
            </button>
          </div>
        )}
      </div>
      <div className="px-3 pt-2 pb-4">
        <Composer placeholder="Tanya lagi, misalnya: yang rutin saja" submitLabel="Kirim" />
        <div className="px-3">
          <ModeNote mode={mode} />
        </div>
      </div>
    </section>
  );
}
