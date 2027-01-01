"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { DUMMY_PRODUCTS } from "@/components/dummy/data";
import { ask } from "@/components/dummy/store";
import { MAX_MESSAGE_LENGTH } from "@/lib/chat";

const EXAMPLES = DUMMY_PRODUCTS.map(({ name }) => name);

/**
 * Contoh yang diketik sendiri di kotak pertanyaan. Satu putaran saja dan kurang dari lima detik,
 * supaya tidak perlu tombol jeda (WCAG 2.2.2). Berhenti begitu kotaknya dipakai.
 */
const FRAMES = EXAMPLES.flatMap((word, i) => {
  const typing = Array.from(word, (_, n) => ({ text: word.slice(0, n + 1), wait: 42 }));
  typing[typing.length - 1].wait = 950;
  if (i === EXAMPLES.length - 1) return typing;
  const erasing = [];
  for (let n = word.length - 4; n > 0; n -= 4) erasing.push({ text: word.slice(0, n), wait: 24 });
  return [...typing, ...erasing];
});

export function QuestionForm() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [typed, setTyped] = useState(EXAMPLES[0]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    function play(frame: number) {
      setTyped(FRAMES[frame].text);
      if (frame + 1 < FRAMES.length) timer.current = setTimeout(play, FRAMES[frame].wait, frame + 1);
    }
    timer.current = setTimeout(play, 700, 0);
    return () => clearTimeout(timer.current);
  }, []);

  function stopTyping() {
    clearTimeout(timer.current);
    setTyped(EXAMPLES[0]);
  }

  function search(question: string) {
    ask(question);
    router.push("/cari");
  }

  return (
    <div className="mt-9 max-w-[39rem]">
      <form
        action="/cari"
        className="flex gap-2 rounded-panel border-[1.5px] border-midnight bg-white p-2 has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-focus max-sm:flex-col"
        onSubmit={(event) => {
          event.preventDefault();
          const question = input.current?.value.trim();
          if (question) search(question);
          else input.current?.focus();
        }}
      >
        <label htmlFor="pertanyaan" className="sr-only">
          Produk ekspor Anda
        </label>
        <input
          ref={input}
          id="pertanyaan"
          type="text"
          autoComplete="off"
          maxLength={MAX_MESSAGE_LENGTH}
          placeholder={`Misalnya: ${typed}`}
          onFocus={stopTyping}
          className="min-w-0 flex-1 rounded-card bg-transparent px-4 py-2.5 text-[1.0625rem] text-ellipsis placeholder:text-soft focus-visible:outline-none"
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
        {EXAMPLES.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => search(name)}
            className="rounded-full bg-kertas px-3.5 py-1.5 font-semibold transition-colors hover:bg-pasir"
          >
            {name[0].toUpperCase() + name.slice(1)}
          </button>
        ))}
      </div>
    </div>
  );
}
