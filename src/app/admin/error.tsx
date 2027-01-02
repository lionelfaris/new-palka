"use client";

import { ScreenError } from "@/components/error/screen-error";

export default function AdminScreenError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <ScreenError
      error={error}
      kept="Menunya tetap bisa dipakai, dan keputusan Anda sebelumnya tidak hilang."
      onRetry={retry}
    />
  );
}
