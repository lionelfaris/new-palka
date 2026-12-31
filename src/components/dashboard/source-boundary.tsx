"use client";

import { catchError, type ErrorInfo } from "next/error";
import { buttonClass } from "./button";

function SourceError({ title }: { title: string }, { retry }: ErrorInfo) {
  return (
    <section role="alert" className="border-l-4 border-caution pl-4">
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mt-1 max-w-prose">
        Sumbernya tidak menjawab atau sedang membatasi permintaan. Tunggu sekitar satu menit, lalu coba lagi.
      </p>
      <button type="button" className={`mt-3 ${buttonClass}`} onClick={() => retry()}>
        Coba lagi
      </button>
    </section>
  );
}

/** Menahan kegagalan satu sumber, supaya bagian lain di halaman tetap tampil. */
export const SourceBoundary = catchError(SourceError);
