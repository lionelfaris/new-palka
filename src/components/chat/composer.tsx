"use client";

import { useEffect, useId, useRef } from "react";
import { MAX_MESSAGE_LENGTH } from "@/lib/chat";
import { useChatSession } from "./chat-provider";

type Props = { placeholder: string; submitLabel: string; large?: boolean };

export function Composer({ placeholder, submitLabel, large = false }: Props) {
  const { draft, setDraft, send, stop, busy } = useChatSession();
  const id = useId();
  const input = useRef<HTMLTextAreaElement>(null);

  // Langsung siap diketik, kecuali di layar sentuh karena papan ketiknya akan menutupi layar.
  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) input.current?.focus({ preventScroll: true });
  }, []);

  function submit() {
    const text = draft.trim();
    if (!text) input.current?.focus();
    else if (!busy) send(text);
  }

  return (
    <form
      className={`bg-white text-ink has-[textarea:focus-visible]:outline-3 has-[textarea:focus-visible]:outline-offset-2 has-[textarea:focus-visible]:outline-focus ${large ? "rounded-panel" : "rounded-card"}`}
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <label htmlFor={id} className="sr-only">
        Pertanyaan
      </label>
      <textarea
        id={id}
        ref={input}
        rows={large ? 3 : 2}
        maxLength={MAX_MESSAGE_LENGTH}
        placeholder={placeholder}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          // Enter mengirim, Shift+Enter membuat baris baru
          if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
          event.preventDefault();
          submit();
        }}
        className={`field-sizing-content on-light block max-h-52 w-full resize-none bg-transparent placeholder:text-soft focus-visible:outline-none ${large ? "min-h-28 px-5.5 pt-5 text-lg" : "min-h-16 px-4 pt-3"}`}
      />
      <div className={`on-light flex justify-end ${large ? "p-3" : "p-2"}`}>
        {busy ? (
          <button
            type="button"
            className="rounded-full border-[1.5px] border-midnight px-5 py-2 font-bold text-midnight hover:bg-kertas"
            onClick={stop}
          >
            Hentikan
          </button>
        ) : (
          <button
            type="submit"
            className={`rounded-full bg-midnight font-bold text-kertas transition-colors hover:bg-midnight-soft ${large ? "px-6 py-3" : "px-5 py-2 text-[0.9375rem]"}`}
          >
            {submitLabel}
          </button>
        )}
      </div>
    </form>
  );
}
