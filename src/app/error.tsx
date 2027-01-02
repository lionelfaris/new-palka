"use client";

import Link from "next/link";
import { BrokenArt } from "@/components/error/art";
import { ErrorPage } from "@/components/error/error-page";
import { ErrorCode, RetryButton } from "@/components/error/retry";

// Untuk halaman tanpa menu: depan, harga, dan masuk. Layar produk dan admin punya error.tsx sendiri.
export default function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <ErrorPage
      art={<BrokenArt />}
      title="Halaman ini gagal dimuat"
      actions={
        <RetryButton onRetry={retry}>
          <Link href="/">Ke halaman depan</Link>
        </RetryButton>
      }
    >
      <p>Kesalahannya ada di Kairou, bukan di Anda. Coba lagi sekarang, biasanya hanya sebentar.</p>
      <ErrorCode error={error} />
    </ErrorPage>
  );
}
