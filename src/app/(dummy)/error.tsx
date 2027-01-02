"use client";

import { backTo } from "@/components/dummy/store";
import { ScreenError } from "@/components/error/screen-error";

export default function ProductScreenError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <ScreenError
      error={error}
      kept="Menunya tetap bisa dipakai, dan isi Daftar Anda tidak berubah."
      onRetry={() => {
        // Error contoh dipicu dari kotak pertanyaan, jadi layarnya dikembalikan ke sana.
        backTo("ask");
        retry();
      }}
    />
  );
}
