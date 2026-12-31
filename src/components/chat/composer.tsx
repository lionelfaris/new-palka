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
    if (text && !busy) send(text);
  }

  return (
    <form
      className="rounded-[3px] border border-ink bg-white has-[textarea:focus-visible]:outline-3 has-[textarea:focus-visible]:outline-offset-2 has-[textarea:focus-visible]:outline-sea"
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
        className={`field-sizing-content block max-h-52 w-full resize-none bg-transparent placeholder:text-ink-soft focus-visible:outline-none ${large ? "min-h-28 px-5 pt-4 text-lg" : "min-h-16 px-3 pt-2.5"}`}
      />
      <div className={`flex justify-end ${large ? "p-3" : "p-2"}`}>
        {busy ? (
          <button
            type="button"
            className="rounded-[3px] border border-ink px-3 py-1.5 font-medium hover:bg-water"
            onClick={stop}
          >
            Hentikan
          </button>
        ) : (
          <button
            type="submit"
            disabled={!draft.trim()}
            className={`rounded-[3px] border border-transparent bg-ink font-medium text-white hover:bg-sea disabled:cursor-default disabled:bg-rule disabled:text-ink-soft ${large ? "px-5 py-2.5 text-lg" : "px-3 py-1.5"}`}
          >
            {submitLabel}
          </button>
        )}
      </div>
    </form>
  );
}
