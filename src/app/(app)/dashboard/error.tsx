"use client";

import { BrokenArt } from "@/components/error/art";
import { ErrorPage } from "@/components/error/error-page";
import { ErrorCode, RetryButton } from "@/components/error/retry";

// Ada di bawah layout yang menyimpan obrolan, jadi obrolannya tidak ikut hilang.
export default function DashboardError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <ErrorPage art={<BrokenArt />} title="Hasilnya gagal dimuat" actions={<RetryButton onRetry={retry} />}>
      <p>Kesalahannya ada di Kairou, bukan di Anda. Obrolan Anda masih tersimpan selama halaman ini tidak ditutup.</p>
      <ErrorCode error={error} />
    </ErrorPage>
  );
}
