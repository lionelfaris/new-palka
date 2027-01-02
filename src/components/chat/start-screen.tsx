"use client";

import Link from "next/link";
import { BigK, Logo } from "@/components/brand/logo";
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
    <div className="on-midnight relative flex min-h-dvh flex-col overflow-hidden bg-midnight px-4 pt-4 pb-10 text-kertas sm:px-8 sm:pt-6">
      <BigK className="absolute -right-32 -bottom-68 h-[30rem] text-midnight-soft lg:-right-76 lg:-bottom-84 lg:h-[66rem]" />
      <header className="relative">
        <Link href="/" aria-label="Kairou, ke halaman depan" className="inline-block">
          <Logo className="w-29 sm:w-34" />
        </Link>
      </header>
      <main className="relative mx-auto my-auto w-full max-w-[46rem] pt-10">
        <h1 className="text-[clamp(2.5rem,1.4rem+3.4vw,4.25rem)] leading-[1.05] font-extrabold">
          Produk apa yang Anda ekspor?
        </h1>
        <p className="mt-4 max-w-[36rem] text-lg font-medium text-soft">
          Tulis dengan bahasa biasa. Jawabannya diambil dari catatan bea cukai Inggris dan UN Comtrade.
        </p>
        <div className="mt-8">
          <Composer large placeholder="Misalnya: saya produsen briket arang tempurung" submitLabel="Cari buyer" />
          <ModeNote mode={mode} />
        </div>

        <h2 className="mt-8 text-sm font-semibold tracking-normal text-soft">Atau coba pertanyaan ini</h2>
        <ul className="mt-2 border-b border-soft/35">
          {examples.map((example) => (
            <li key={example} className="border-t border-soft/35">
              <button
                type="button"
                className="w-full py-3.5 text-left font-semibold underline-offset-4 hover:underline"
                onClick={() => send(example)}
              >
                {example}
              </button>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
