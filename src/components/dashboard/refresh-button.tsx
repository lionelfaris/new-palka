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
    <button type="submit" className={`${buttonClass} @max-compact:px-2.5`} disabled={pending} data-pending={pending || undefined}>
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className={`size-5 @compact:hidden ${pending ? "motion-safe:animate-spin" : ""}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20 11a8 8 0 1 0-2.3 6.3M20 5v6h-6" />
      </svg>
      <span className="@max-compact:sr-only">{pending ? "Mengambil ulang…" : "Ambil ulang data"}</span>
    </button>
  );
}
