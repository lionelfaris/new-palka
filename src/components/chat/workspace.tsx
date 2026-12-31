"use client";

import { APP_NAME } from "@/lib/app";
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
    <div className="group flex h-dvh flex-col">
      <header className="flex items-center justify-between gap-4 border-b border-ink bg-water px-4 py-2.5 sm:px-6">
        <p className="text-xl font-bold">{APP_NAME}</p>
        <button type="button" className="font-medium underline underline-offset-3" onClick={startOver}>
          Mulai baru
        </button>
      </header>

      <div className="flex border-b border-rule bg-water lg:hidden">
        <PaneButton active={pane === "chat"} onClick={() => setPane("chat")}>
          Obrolan
        </PaneButton>
        <PaneButton active={pane === "result"} onClick={() => setPane("result")}>
          Hasil
        </PaneButton>
      </div>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[23rem_minmax(0,1fr)] xl:grid-cols-[26rem_minmax(0,1fr)]">
        <ChatPanel mode={mode} />
        <main
          className={`@container min-h-0 overflow-y-auto border-rule lg:border-l ${pane === "chat" ? "max-lg:hidden" : ""}`}
        >
          {children}
        </main>
      </div>
    </div>
  );
}

function PaneButton(props: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={props.active}
      onClick={props.onClick}
      className="flex-1 border-b-4 border-transparent py-2 font-medium aria-pressed:border-ink aria-[pressed=false]:text-ink-soft"
    >
      {props.children}
    </button>
  );
}
