"use client";

import { APP_NAME } from "@/lib/app";
import type { ChatMode } from "@/lib/chat";
import { useChatSession } from "./chat-provider";
import { Composer } from "./composer";
import { ModeNote } from "./mode-note";

const EXAMPLES = [
  "Siapa importir briket arang tempurung di Inggris?",
  "Importir kopi hijau yang rutin di London",
  "Seberapa besar pasar kelapa parut kering di Belanda?",
];
/** Butuh AI sungguhan, karena produknya di luar daftar kata kunci. */
const AI_EXAMPLE = "Saya produsen keranjang rotan. Apa kode HS-nya, dan siapa importirnya di Inggris?";

export function StartScreen({ mode }: { mode: ChatMode }) {
  const { send } = useChatSession();
  const examples = mode === "rules" ? EXAMPLES : [...EXAMPLES, AI_EXAMPLE];

  return (
    <main className="min-h-dvh bg-water px-4 pt-5 pb-16 sm:px-8">
      <p className="text-xl font-bold">{APP_NAME}</p>
      <div className="mx-auto mt-[12vh] max-w-[46rem]">
        <h1 className="text-3xl leading-tight font-bold sm:text-[2.75rem] sm:leading-[1.15]">
          Siapa yang membeli produkmu di luar negeri?
        </h1>
        <p className="mt-3 max-w-prose text-lg">
          Tulis produkmu dengan bahasa biasa. Jawabannya diambil dari catatan bea cukai Inggris dan UN Comtrade.
        </p>
        <div className="mt-7">
          <Composer large placeholder="Misalnya: saya produsen briket arang tempurung" submitLabel="Cari pembeli" />
          <ModeNote mode={mode} />
        </div>

        <h2 className="mt-10 font-bold">Atau coba pertanyaan ini</h2>
        <ul className="mt-2 border-b border-rule">
          {examples.map((example) => (
            <li key={example} className="border-t border-rule">
              <button type="button" className="w-full px-2 py-3 text-left hover:bg-white" onClick={() => send(example)}>
                {example}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
