"use client";

import { useRouter } from "next/navigation";
import { useRef } from "react";
import { MAX_MESSAGE_LENGTH } from "@/lib/chat";
import { leaveQuestion } from "@/lib/handoff";

const EXAMPLES = [
  { label: "Briket arang tempurung", question: "Siapa importir briket arang tempurung di Inggris?" },
  { label: "Kopi hijau", question: "Siapa importir kopi hijau di Inggris?" },
  { label: "Kelapa parut kering", question: "Siapa importir kelapa parut kering di Inggris?" },
];

export function QuestionForm() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);

  function ask(question: string) {
    leaveQuestion(question);
    router.push("/dashboard");
  }

  return (
    <div className="mt-9 max-w-[39rem]">
      <form
        action="/dashboard"
        className="flex gap-2 rounded-panel border-[1.5px] border-midnight bg-white p-2 has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-focus max-sm:flex-col"
        onSubmit={(event) => {
          event.preventDefault();
          const question = input.current?.value.trim();
          if (question) ask(question);
          else input.current?.focus();
        }}
      >
        <label htmlFor="produk" className="sr-only">
          Produk ekspor Anda
        </label>
        <input
          ref={input}
          id="produk"
          type="text"
          autoComplete="off"
          maxLength={MAX_MESSAGE_LENGTH}
          placeholder="Misalnya: briket arang tempurung"
          className="min-w-0 flex-1 rounded-card bg-transparent px-4 py-2.5 text-[1.0625rem] placeholder:text-soft focus-visible:outline-none"
        />
        <button
          type="submit"
          className="rounded-full bg-coral px-6 py-2.5 font-bold text-ink transition-colors hover:bg-coral-soft"
        >
          Cari buyer
        </button>
      </form>
      <div className="mt-4 flex flex-wrap items-center gap-2 text-[0.9375rem]">
        <span className="text-soft">Coba:</span>
        {EXAMPLES.map(({ label, question }) => (
          <button
            key={label}
            type="button"
            onClick={() => ask(question)}
            className="rounded-full bg-kertas px-3.5 py-1.5 font-semibold transition-colors hover:bg-pasir"
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
