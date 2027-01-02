"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { mainButtonClass } from "@/components/dummy/classes";

/** Kode ini ada juga di catatan server, jadi admin bisa mencari sebabnya. Kesalahan di browser tidak punya kode. */
export function errorCode(error: unknown): string | null {
  return error instanceof Error && "digest" in error && typeof error.digest === "string" ? error.digest : null;
}

export function ErrorCode({ error }: { error: unknown }) {
  const code = errorCode(error);
  return (
    code && (
      <p>
        Kalau masih gagal, kirim kode ini ke admin Kairou: <code className="font-mono font-medium">{code}</code>
      </p>
    )
  );
}

const MINUTE = 60_000;

/**
 * Kapan "Coba lagi" terakhir ditekan. Diingat di luar komponen, karena kalau gagal lagi React memasang halaman error
 * yang baru, kadang setelah layarnya sempat kosong.
 */
let lastTry: number | null = null;

export function RetryButton({ onRetry, children }: { onRetry: () => void; children?: React.ReactNode }) {
  const button = useRef<HTMLButtonElement>(null);
  const resultId = useId();
  const [failedAgain] = useState(() => lastTry !== null && Date.now() - lastTry < MINUTE);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    // Tombol yang tadi ditekan sudah diganti, jadi fokusnya dikembalikan ke penggantinya.
    if (failedAgain && document.activeElement === document.body) button.current?.focus();
  }, [failedAgain]);

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-disabled={pending}
        aria-describedby={failedAgain ? resultId : undefined}
        className={`${mainButtonClass} aria-disabled:bg-midnight-soft`}
        onClick={() => {
          if (pending) return;
          lastTry = Date.now();
          startTransition(onRetry);
        }}
      >
        {pending ? "Mencoba lagi…" : "Coba lagi"}
      </button>
      {children}
      {failedAgain && (
        <p id={resultId} className={`w-full font-medium ${pending ? "invisible" : ""}`}>
          Masih gagal. Tunggu sekitar satu menit, lalu coba lagi.
        </p>
      )}
    </>
  );
}
