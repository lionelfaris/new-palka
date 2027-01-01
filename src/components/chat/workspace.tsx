"use client";

import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import type { ChatMode } from "@/lib/chat";
import { ChatPanel } from "./chat-panel";
import { useChatSession } from "./chat-provider";
import { StartScreen } from "./start-screen";

/** Layar awal sebelum ada pertanyaan. Setelah itu obrolan di kiri dan hasil di kanan. */
export function Workspace({
  mode,
  hasResult,
  children,
}: {
  mode: ChatMode;
  hasResult: boolean;
  children: React.ReactNode;
}) {
  const { messages, pane, setPane, startOver } = useChatSession();
  if (!hasResult && messages.length === 0) return <StartScreen mode={mode} />;

  return (
    <main className="group flex h-dvh flex-col lg:grid lg:grid-cols-[22rem_minmax(0,1fr)] lg:p-3 xl:grid-cols-[25rem_minmax(0,1fr)]">
      <div
        className={`on-midnight flex min-h-0 flex-col bg-midnight text-kertas lg:rounded-l-card ${pane === "chat" ? "flex-1" : ""}`}
      >
        <header className="flex items-center justify-between gap-4 px-4 pt-4 pb-3 lg:px-6 lg:pt-5">
          <Link href="/" aria-label="Kairou, ke halaman depan">
            <Logo className="w-29" />
          </Link>
          <button
            type="button"
            className="rounded-full bg-midnight-soft px-4 py-2 text-sm font-semibold transition-colors hover:bg-kertas hover:text-midnight"
            onClick={startOver}
          >
            Mulai baru
          </button>
        </header>

        <div className="mx-4 mb-4 flex rounded-full bg-midnight-soft p-1 lg:hidden">
          <PaneButton active={pane === "chat"} onClick={() => setPane("chat")}>
            Obrolan
          </PaneButton>
          <PaneButton active={pane === "result"} onClick={() => setPane("result")}>
            Hasil
          </PaneButton>
        </div>

        <ChatPanel mode={mode} />
      </div>
      <section
        aria-label="Hasil"
        className={`@container min-h-0 flex-1 overflow-y-auto bg-white lg:rounded-r-card ${pane === "chat" ? "max-lg:hidden" : ""}`}
      >
        {children}
      </section>
    </main>
  );
}

function PaneButton(props: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={props.active}
      onClick={props.onClick}
      className="flex-1 rounded-full py-2 text-[0.9375rem] font-semibold aria-pressed:bg-kertas aria-pressed:text-midnight"
    >
      {props.children}
    </button>
  );
}
