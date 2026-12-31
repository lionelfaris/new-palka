"use client";

import { useFormStatus } from "react-dom";
import { refreshTradeData } from "@/app/(app)/dashboard/actions";
import { buttonClass } from "./button";

export function RefreshButton({ hs6 }: { hs6: string }) {
  return (
    <form action={refreshTradeData} className="shrink-0">
      <input type="hidden" name="hs6" value={hs6} />
      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    // data-pending membuat isi halaman meredup selama data diambil ulang (lihat results.tsx)
    <button type="submit" className={buttonClass} disabled={pending} data-pending={pending || undefined}>
      {pending ? "Mengambil ulang…" : "Ambil ulang data"}
    </button>
  );
}
