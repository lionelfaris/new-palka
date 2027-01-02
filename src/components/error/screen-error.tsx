"use client";

import { h1Class } from "@/components/dummy/classes";
import { BrokenArt } from "./art";
import { ErrorCode, RetryButton } from "./retry";

/** Kegagalan satu layar. Dipakai di dalam rangka yang menunya masih jalan. */
export function ScreenError(props: {
  error: unknown;
  onRetry: () => void;
  /** Apa yang tidak ikut hilang. */
  kept: string;
}) {
  return (
    <div role="alert" className="max-w-[40rem] pt-[4vh]">
      <BrokenArt className="max-w-[20rem]" />
      <h1 className={`${h1Class} mt-6`}>Layar ini gagal dibuka</h1>
      <div className="mt-4 space-y-3 text-lg">
        <p>Kesalahannya ada di Kairou, bukan di Anda. {props.kept}</p>
        <ErrorCode error={props.error} />
      </div>
      <div className="mt-7 flex flex-wrap items-center gap-4">
        <RetryButton onRetry={props.onRetry} />
      </div>
    </div>
  );
}
